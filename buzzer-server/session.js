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
} = require('../src/shared/events.js');

class Session {
    constructor() {
        this.roundNumber = 1;
        this.roundState = ROUND_IDLE;
        this.buzzes = [];          // Ordered array of { teamName, timestamp, rank }
        this.rounds = [];          // History: [{ roundNumber, buzzes }]
        this.players = new Map();  // Map<socketId, { teamName, joinOrder, buzzed, online, clientToken }>
        this.allowedTeams = [];    // Synced from Host: [{ id, name, color, score }]
        this.roundOpenedAt = null; // process.hrtime.bigint() when round opened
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
        return { removed, renamed };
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
                return { success: true, teamName: player.teamName, joinOrder: existingOrder };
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

        return { success: true, teamName: trimmed, joinOrder: this.joinCounter };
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

    // ── Buzz Handling ──

    recordBuzz(socketId) {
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
