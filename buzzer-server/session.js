/**
 * Adapted from Zenith Buzzer (https://github.com/Mohammed-Asfar/zenith-buzzer)
 * Licensed under the MIT License - see buzzer-server/LICENSE for full text.
 * Modified for Turing Jeopardy (standalone Node/Socket.IO integration & custom UI).
 */

// Session & Round state machine
const {
    ROUND_IDLE,
    ROUND_OPEN,
    ROUND_CLOSED,
    MODE_BUZZER,
    MODE_FINAL_WAGER,
    MODE_FINAL_INPUT,
} = require('../src/shared/events.js');

const MAX_FINAL_ANSWER_LENGTH = 140;

class Session {
    constructor() {
        this.roundNumber = 1;
        this.roundState = ROUND_IDLE;
        this.mode = MODE_BUZZER;       // 'BUZZER' | 'FINAL_WAGER' | 'FINAL_INPUT'
        this.finalWagerOpen = false;
        this.finalInputOpen = false;
        this.finalWagers = new Map();  // Map<teamNameLower, { teamName, wager, submittedAt }>
        this.finalAnswers = new Map(); // Map<teamNameLower, { teamName, answer, submittedAt }>
        this.buzzes = [];              // Ordered array of { teamName, timestamp, rank }
        this.rounds = [];              // History: [{ roundNumber, buzzes }]
        this.players = new Map();      // Map<socketId, { teamName, joinOrder, buzzed, online, clientToken }>
        this.allowedTeams = [];        // Synced from Host: [{ id, name, color, score }]
        this.roundOpenedAt = null;     // process.hrtime.bigint() when round opened
        this.joinLocked = false;
        this.joinCounter = 0;
    }

    setAllowedTeams(teams) {
        if (!Array.isArray(teams)) return { removed: [], renamed: [] };
        const prev = this.allowedTeams;
        const prevById = new Map(prev.map((t) => [t.id, t]));
        const incomingIds = new Set();
        const next = [];

        for (const t of teams) {
            if (!t) continue;
            const id = String(t.id || t.name || '');
            if (!id) continue;
            incomingIds.add(id);
            const trimmed = typeof t.name === 'string' ? t.name.trim().slice(0, 30) : '';
            const incomingScore = typeof t.score === 'number' && Number.isFinite(t.score) ? t.score : null;
            if (trimmed) {
                next.push({
                    id,
                    name: trimmed,
                    color: typeof t.color === 'string' ? t.color : '#06b6d4',
                    score: incomingScore !== null ? incomingScore : (prevById.has(id) ? prevById.get(id).score : 0),
                });
            } else if (prevById.has(id)) {
                // Team name is temporarily empty while host edits the input; keep previous entry intact
                next.push({
                    ...prevById.get(id),
                    color: typeof t.color === 'string' ? t.color : prevById.get(id).color,
                    score: incomingScore !== null ? incomingScore : prevById.get(id).score,
                });
            }
        }

        const nextById = new Map(next.map((t) => [t.id, t]));
        const nextNamesLower = new Set(next.map((t) => t.name.toLowerCase()));
        const renamed = [];
        const removed = [];

        for (const prevTeam of prev) {
            const matchedNext = nextById.get(prevTeam.id);
            if (matchedNext) {
                if (matchedNext.name !== prevTeam.name) {
                    for (const [sid, p] of this.players) {
                        if (p.teamName.toLowerCase() === prevTeam.name.toLowerCase()) {
                            const res = this.renamePlayer(sid, matchedNext.name);
                            if (res.success) {
                                renamed.push({ socketId: sid, oldName: res.oldName, newName: res.newName });
                            }
                        }
                    }
                }
            } else if (!incomingIds.has(prevTeam.id) && !nextNamesLower.has(prevTeam.name.toLowerCase())) {
                const del = this.removePlayerByName(prevTeam.name);
                if (del) {
                    removed.push({ socketId: del.socketId, teamName: del.player.teamName });
                }
            }
        }

        this.allowedTeams = next;

        // Re-clamp any submitted wagers if a team's authoritative score dropped
        let wagersClamped = false;
        for (const t of this.allowedTeams) {
            const key = t.name.toLowerCase();
            if (this.finalWagers.has(key)) {
                const maxAllowed = Math.max(0, Math.floor(t.score || 0));
                const existing = this.finalWagers.get(key);
                if (existing.wager > maxAllowed) {
                    this.finalWagers.set(key, {
                        ...existing,
                        wager: maxAllowed,
                        submittedAt: Date.now(),
                    });
                    wagersClamped = true;
                }
            }
        }
        return { removed, renamed, wagersClamped };
    }

    getAllowedTeams() {
        const onlineNames = new Set();
        for (const [, player] of this.players) {
            if (player.online) onlineNames.add(player.teamName.toLowerCase());
        }
        return this.allowedTeams.map((t) => ({
            ...t,
            taken: onlineNames.has(t.name.toLowerCase()),
        }));
    }

    // ── Player Management ──

    addPlayer(socketId, teamName, clientToken) {
        // Validate team name
        const trimmed = (teamName || '').trim();
        if (!trimmed) {
            return { success: false, error: 'Team name is required.' };
        }
        if (trimmed.length > 30) {
            return { success: false, error: 'Team name must be 30 characters or less.' };
        }

        const token = typeof clientToken === 'string' && clientToken.trim() ? clientToken.trim() : null;

        // Check if same name exists (reconnecting player vs hijack attempt)
        for (const [oldSocketId, player] of this.players) {
            if (player.teamName.toLowerCase() === trimmed.toLowerCase()) {
                const tokenMatches = !!(player.clientToken && token && player.clientToken === token);

                if (player.online && !tokenMatches) {
                    return { success: false, error: 'Team is already connected on another device.' };
                }
                if (this.joinLocked && player.clientToken && !tokenMatches) {
                    return { success: false, error: 'Joining is locked — device mismatch. Ask host to unlock.' };
                }

                // Replace old socket entry with new one (verified reconnection or unlocked offline takeover)
                this.players.delete(oldSocketId);
                const existingOrder = player.joinOrder;
                this.players.set(socketId, {
                    teamName: player.teamName,
                    joinOrder: existingOrder,
                    buzzed: player.buzzed,
                    online: true,
                    clientToken: token || player.clientToken,
                });
                const saved = this.finalAnswers.get(player.teamName.toLowerCase());
                const savedWager = this.finalWagers.get(player.teamName.toLowerCase());
                return {
                    success: true,
                    teamName: player.teamName,
                    joinOrder: existingOrder,
                    finalAnswer: saved ? saved.answer : '',
                    finalWager: savedWager ? savedWager.wager : null,
                };
            }
        }

        if (this.joinLocked) {
            return { success: false, error: 'Joining is currently locked.' };
        }

        this.joinCounter++;
        this.players.set(socketId, {
            teamName: trimmed,
            joinOrder: this.joinCounter,
            buzzed: false,
            online: true,
            clientToken: token,
        });

        const saved = this.finalAnswers.get(trimmed.toLowerCase());
        const savedWager = this.finalWagers.get(trimmed.toLowerCase());
        return {
            success: true,
            teamName: trimmed,
            joinOrder: this.joinCounter,
            finalAnswer: saved ? saved.answer : '',
            finalWager: savedWager ? savedWager.wager : null,
        };
    }

    removePlayer(socketId) {
        const player = this.players.get(socketId);
        if (player) {
            this.players.delete(socketId);
            return player;
        }
        return null;
    }

    removePlayerByName(teamName) {
        const target = String(teamName || '').trim().toLowerCase();
        for (const [socketId, player] of this.players) {
            if (player.teamName.toLowerCase() === target) {
                this.players.delete(socketId);
                const beforeLen = this.buzzes.length;
                this.buzzes = this.buzzes.filter((b) => b.teamName.toLowerCase() !== target);
                if (this.buzzes.length !== beforeLen) {
                    this.buzzes.forEach((b, idx) => { b.rank = idx + 1; });
                }
                return { socketId, player };
            }
        }
        return null;
    }

    setPlayerOffline(socketId) {
        const player = this.players.get(socketId);
        if (player) {
            player.online = false;
            return player;
        }
        return null;
    }

    getPlayerList() {
        const list = [];
        for (const [socketId, player] of this.players) {
            const { clientToken: _token, ...publicPlayer } = player;
            list.push({ socketId, ...publicPlayer });
        }
        return list.sort((a, b) => a.joinOrder - b.joinOrder);
    }

    getPlayerBySocketId(socketId) {
        return this.players.get(socketId) || null;
    }

    clearPlayers() {
        this.players.clear();
        this.finalWagers.clear();
        this.finalAnswers.clear();
        this.joinCounter = 0;
    }

    setJoinLocked(locked) {
        this.joinLocked = locked;
    }

    renamePlayer(socketId, newName) {
        const trimmed = (newName || '').trim();
        if (!trimmed || trimmed.length > 30) return { success: false };

        // Check uniqueness among online players; remove stale offline duplicates
        for (const [sid, p] of this.players) {
            if (sid !== socketId && p.teamName.toLowerCase() === trimmed.toLowerCase()) {
                if (p.online) {
                    return { success: false, error: 'Name already taken.' };
                }
                this.players.delete(sid);
            }
        }

        const player = this.players.get(socketId);
        if (!player) return { success: false };

        const oldName = player.teamName;
        player.teamName = trimmed;

        // Update any buzzes in current round
        for (const buzz of this.buzzes) {
            if (buzz.teamName === oldName) {
                buzz.teamName = trimmed;
            }
        }

        // Migrate any submitted Final Jeopardy answer & wager to the new team name
        const oldKey = oldName.toLowerCase();
        const newKey = trimmed.toLowerCase();
        if (this.finalAnswers.has(oldKey)) {
            const existing = this.finalAnswers.get(oldKey);
            this.finalAnswers.delete(oldKey);
            this.finalAnswers.set(newKey, { ...existing, teamName: trimmed });
        }
        if (this.finalWagers.has(oldKey)) {
            const existing = this.finalWagers.get(oldKey);
            this.finalWagers.delete(oldKey);
            this.finalWagers.set(newKey, { ...existing, teamName: trimmed });
        }

        return { success: true, oldName, newName: trimmed };
    }

    // ── Round Management ──

    openBuzzer() {
        if (this.roundState === ROUND_OPEN) return false;
        this.roundState = ROUND_OPEN;
        this.roundOpenedAt = process.hrtime.bigint();
        this.buzzes = [];
        // Reset buzzed flag for all players
        for (const [, player] of this.players) {
            player.buzzed = false;
        }
        return true;
    }

    reopenBuzzer(excludedTeams = []) {
        const excluded = new Set(
            (Array.isArray(excludedTeams) ? excludedTeams : [])
                .map((n) => String(n || '').trim().toLowerCase())
                .filter(Boolean)
        );
        this.roundState = ROUND_OPEN;
        this.roundOpenedAt = process.hrtime.bigint();
        this.buzzes = [];
        for (const [, player] of this.players) {
            player.buzzed = excluded.has(player.teamName.toLowerCase());
        }
        return true;
    }

    closeBuzzer() {
        if (this.roundState !== ROUND_OPEN) return false;
        this.roundState = ROUND_CLOSED;
        return true;
    }

    resetRound() {
        this.roundState = ROUND_IDLE;
        this.roundOpenedAt = null;
        this.buzzes = [];
        for (const [, player] of this.players) {
            player.buzzed = false;
        }
        return true;
    }

    nextRound() {
        // Archive current round
        this.rounds.push({
            roundNumber: this.roundNumber,
            buzzes: [...this.buzzes],
        });
        this.roundNumber++;
        this.roundState = ROUND_IDLE;
        this.roundOpenedAt = null;
        this.buzzes = [];
        for (const [, player] of this.players) {
            player.buzzed = false;
        }
        return this.roundNumber;
    }

    // ── Mode & Final Jeopardy Wager / Answer Handling ──

    setMode(mode, isOpen = false) {
        const nextMode =
            mode === MODE_FINAL_WAGER
                ? MODE_FINAL_WAGER
                : mode === MODE_FINAL_INPUT
                    ? MODE_FINAL_INPUT
                    : MODE_BUZZER;
        const nextWagerOpen = nextMode === MODE_FINAL_WAGER ? !!isOpen : false;
        const nextInputOpen = nextMode === MODE_FINAL_INPUT ? !!isOpen : false;
        const changed =
            this.mode !== nextMode ||
            this.finalWagerOpen !== nextWagerOpen ||
            this.finalInputOpen !== nextInputOpen;
        this.mode = nextMode;
        this.finalWagerOpen = nextWagerOpen;
        this.finalInputOpen = nextInputOpen;
        if (changed && nextMode !== MODE_BUZZER) {
            this.roundState = ROUND_IDLE;
            this.roundOpenedAt = null;
        }
        return changed;
    }

    recordFinalWager(socketId, rawWager) {
        if (this.mode !== MODE_FINAL_WAGER) {
            return { success: false, error: 'Wagers are only accepted during Final Jeopardy wagering.' };
        }
        if (!this.finalWagerOpen) {
            return { success: false, error: 'Wagering is currently closed.' };
        }
        const player = this.players.get(socketId);
        if (!player) {
            return { success: false, error: 'Player not found.' };
        }
        const teamKey = player.teamName.toLowerCase();
        const teamEntry = this.allowedTeams.find((t) => t.name.toLowerCase() === teamKey);
        if (!teamEntry) {
            return { success: false, error: 'Your team is not linked to the scoreboard. Ask the host.' };
        }

        // Strict integer validation (rejects NaN, floats, strings with junk, booleans, objects)
        let parsed = null;
        if (typeof rawWager === 'number') {
            if (!Number.isFinite(rawWager) || !Number.isInteger(rawWager)) {
                return { success: false, error: 'Wager must be a whole number.' };
            }
            parsed = rawWager;
        } else if (typeof rawWager === 'string') {
            const trimmed = rawWager.trim();
            if (!/^-?\d+$/.test(trimmed)) {
                return { success: false, error: 'Wager must be a whole number.' };
            }
            parsed = Number(trimmed);
            if (!Number.isSafeInteger(parsed)) {
                return { success: false, error: 'Wager must be a valid whole number.' };
            }
        } else {
            return { success: false, error: 'Wager must be a whole number.' };
        }

        if (parsed < 0) {
            return { success: false, error: 'Wager cannot be negative.' };
        }

        const maxAllowed = Math.max(0, Math.floor(Number.isFinite(teamEntry.score) ? teamEntry.score : 0));
        if (parsed > maxAllowed) {
            return {
                success: false,
                error:
                    maxAllowed === 0
                        ? 'With 0 or negative points, your max wager is 0.'
                        : `Wager cannot exceed your current points (${maxAllowed.toLocaleString()}).`,
            };
        }

        const entry = {
            teamName: player.teamName,
            wager: parsed,
            submittedAt: Date.now(),
        };
        this.finalWagers.set(teamKey, entry);
        return { success: true, ...entry, maxAllowed };
    }

    clearFinalWagers() {
        this.finalWagers.clear();
        return true;
    }

    getFinalWagers() {
        return Array.from(this.finalWagers.values()).sort((a, b) => a.submittedAt - b.submittedAt);
    }

    recordFinalAnswer(socketId, rawAnswer) {
        if (this.mode !== MODE_FINAL_INPUT) {
            return { success: false, error: 'Text answers are only accepted during Final Jeopardy.' };
        }
        if (!this.finalInputOpen) {
            return { success: false, error: 'Answer submissions are currently closed.' };
        }
        const player = this.players.get(socketId);
        if (!player) {
            return { success: false, error: 'Player not found.' };
        }
        const cleaned = String(rawAnswer || '').replace(/\s+/g, ' ').trim().slice(0, MAX_FINAL_ANSWER_LENGTH);
        if (!cleaned) {
            return { success: false, error: 'Please enter an answer before submitting.' };
        }
        const entry = {
            teamName: player.teamName,
            answer: cleaned,
            submittedAt: Date.now(),
        };
        this.finalAnswers.set(player.teamName.toLowerCase(), entry);
        return { success: true, ...entry };
    }

    clearFinalAnswers() {
        this.finalAnswers.clear();
        return true;
    }

    getFinalAnswers() {
        return Array.from(this.finalAnswers.values()).sort((a, b) => a.submittedAt - b.submittedAt);
    }

    // ── Buzz Handling ──

    recordBuzz(socketId) {
        if (this.mode !== MODE_BUZZER) {
            return { success: false, error: 'Buzzers are disabled during Final Jeopardy.' };
        }
        if (this.roundState !== ROUND_OPEN) {
            return { success: false, error: 'Buzzer is not open.' };
        }

        const player = this.players.get(socketId);
        if (!player) {
            return { success: false, error: 'Player not found.' };
        }

        if (player.buzzed) {
            return { success: false, error: 'Already buzzed.' };
        }

        player.buzzed = true;
        const rank = this.buzzes.length + 1;
        const timestamp = process.hrtime.bigint();
        const reactionMs = this.roundOpenedAt
            ? Math.max(0, Number((timestamp - this.roundOpenedAt) / 1000000n))
            : null;
        const suspicious = reactionMs !== null && reactionMs < 80;

        const buzz = {
            teamName: player.teamName,
            timestamp: timestamp.toString(),
            rank: rank,
            reactionMs,
            suspicious,
        };

        this.buzzes.push(buzz);
        return { success: true, ...buzz };
    }

    // ── State Getters ──

    getRoundState() {
        return {
            roundNumber: this.roundNumber,
            state: this.roundState,
            mode: this.mode,
            finalWagerOpen: this.finalWagerOpen,
            finalInputOpen: this.finalInputOpen,
            buzzes: this.buzzes,
            joinLocked: this.joinLocked,
        };
    }

    getSessionData() {
        return {
            rounds: [
                ...this.rounds,
                {
                    roundNumber: this.roundNumber,
                    buzzes: [...this.buzzes],
                },
            ],
        };
    }
}

module.exports = Session;
