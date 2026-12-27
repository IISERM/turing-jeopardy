// Player interface — Socket.IO client + UI logic
(function () {
    'use strict';

    // ── Event Constants ──
    const EVENTS = {
        PLAYER_JOIN: 'player:join',
        PLAYER_BUZZ: 'player:buzz',
        SERVER_JOIN_RESULT: 'server:joinResult',
        SERVER_ROUND_STATE: 'server:roundState',
        SERVER_BUZZ_RANK: 'server:buzzRank',
        PLAYER_REQUEST_NAME_CHANGE: 'player:requestNameChange',
        SERVER_NAME_CHANGE_RESULT: 'server:nameChangeResult',
        SERVER_TEAM_LIST: 'server:teamList',
        ROUND_IDLE: 'IDLE',
        ROUND_OPEN: 'OPEN',
        ROUND_CLOSED: 'CLOSED',
    };

    let socket;
    let teamName = '';
    let hasBuzzed = false;
    let cachedTeams = [];
    let cachedJoinLocked = false;

    function getOrCreateClientToken() {
        const key = 'zenith-client-token';
        let token = localStorage.getItem(key);
        if (token) return token;
        if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
            const bytes = new Uint8Array(16);
            window.crypto.getRandomValues(bytes);
            token = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
        } else {
            token = Date.now().toString(36) + '_' + Math.random().toString(36).slice(2);
        }
        localStorage.setItem(key, token);
        return token;
    }

    const clientToken = getOrCreateClientToken();

    // ── DOM References ──
    const $joinScreen = document.getElementById('join-screen');
    const $buzzerScreen = document.getElementById('buzzer-screen');
    const $teamInput = document.getElementById('team-name-input');
    const $joinLockedBanner = document.getElementById('join-locked-banner');
    const $teamPicker = document.getElementById('team-picker');
    const $teamPickerFilter = document.getElementById('team-picker-filter');
    const $teamPickerList = document.getElementById('team-picker-list');
    const $btnJoin = document.getElementById('btn-join');
    const $joinError = document.getElementById('join-error');
    const $teamLabel = document.getElementById('team-label');
    const $teamScoreBadge = document.getElementById('team-score-badge');
    const $teamScore = document.getElementById('team-score');
    const $statusMsg = document.getElementById('status-msg');
    const $btnBuzz = document.getElementById('btn-buzz');
    const $rankDisplay = document.getElementById('rank-display');
    const $rankIcon = document.getElementById('rank-icon');
    const $rankText = document.getElementById('rank-text');

    // ── Connect to server ──
    function connect() {
        socket = io('/player');

        socket.on('connect', () => {
            console.log('[Player] Connected:', socket.id);
            const activeOrSaved = teamName || localStorage.getItem('zenith-team');
            if (activeOrSaved) {
                autoRejoin(activeOrSaved);
            }
        });

        socket.on(EVENTS.SERVER_ROUND_STATE, (data) => {
            updateBuzzerState(data);
        });

        socket.on(EVENTS.SERVER_TEAM_LIST, (data) => {
            renderTeamPicker((data && data.teams) || [], !!(data && data.joinLocked));
        });

        socket.on(EVENTS.SERVER_BUZZ_RANK, (data) => {
            showRank(data.rank);
        });

        socket.on('server:kicked', () => {
            localStorage.removeItem('zenith-team');
            alert('You have been removed by the admin.');
            location.reload();
        });

        socket.on('disconnect', () => {
            $statusMsg.innerHTML = '<p class="text-danger text-lg font-semibold">Disconnected — trying to reconnect...</p>';
        });

        socket.on('reconnect', () => {
            $statusMsg.innerHTML = '<p class="text-success text-lg">Reconnected!</p>';
        });

        socket.on(EVENTS.SERVER_NAME_CHANGE_RESULT, (data) => {
            const $status = document.getElementById('name-change-status');
            if (data.approved) {
                teamName = data.newName;
                localStorage.setItem('zenith-team', teamName);
                $teamLabel.textContent = teamName;
                updateTeamScore();
                document.getElementById('name-change-form').classList.add('hidden');
                $status.classList.add('hidden');
            } else {
                $status.textContent = data.reason || 'Request denied';
                $status.className = 'text-xs text-center text-danger';
                $status.classList.remove('hidden');
            }
        });
    }

    // ── Join Flow ──
    function joinWithTeamName(name) {
        if (!socket || !socket.connected) {
            showError('Not connected to buzzer server yet. Retrying...');
            return;
        }
        if (!name) {
            showError('Please enter a team name.');
            return;
        }
        if (name.length > 30) {
            showError('Team name must be 30 characters or less.');
            return;
        }

        $btnJoin.disabled = true;
        $btnJoin.textContent = 'Joining...';

        socket.emit(EVENTS.PLAYER_JOIN, { teamName: name, clientToken }, (result) => {
            if (result && result.success) {
                teamName = result.teamName;
                localStorage.setItem('zenith-team', teamName);
                $teamLabel.textContent = teamName;
                updateTeamScore();
                $joinScreen.classList.add('hidden');
                $buzzerScreen.classList.remove('hidden');
            } else {
                showError((result && result.error) || 'Could not join. Try again.');
                $btnJoin.disabled = false;
                $btnJoin.textContent = 'Join Game';
            }
        });
    }

    function doJoin() {
        joinWithTeamName($teamInput.value.trim());
    }

    function updateTeamScore() {
        if (!$teamScoreBadge || !$teamScore) return;
        const normalized = teamName.trim().toLowerCase();
        const match = normalized
            ? cachedTeams.find((t) => String(t.name || '').trim().toLowerCase() === normalized)
            : null;
        if (!match || typeof match.score !== 'number' || !Number.isFinite(match.score)) {
            $teamScoreBadge.classList.add('hidden');
            return;
        }
        $teamScore.textContent = Math.round(match.score).toLocaleString();
        $teamScoreBadge.classList.toggle('is-negative', match.score < 0);
        $teamScoreBadge.classList.remove('hidden');
    }

    function renderTeamPicker(teams, joinLocked) {
        cachedTeams = Array.isArray(teams) ? teams : [];
        cachedJoinLocked = !!joinLocked;
        updateTeamScore();

        if ($joinLockedBanner) {
            $joinLockedBanner.classList.toggle('hidden', !cachedJoinLocked);
        }
        if ($teamInput) {
            $teamInput.disabled = cachedJoinLocked;
        }
        if ($btnJoin && !teamName) {
            $btnJoin.disabled = cachedJoinLocked;
            $btnJoin.textContent = cachedJoinLocked ? 'Joining Locked' : 'Join Game';
        }
        if (!$teamPicker || !$teamPickerList) return;
        if (cachedTeams.length === 0) {
            $teamPicker.classList.add('hidden');
            if ($teamPickerFilter) $teamPickerFilter.classList.add('hidden');
            $teamPickerList.innerHTML = '';
            return;
        }

        if ($teamPickerFilter) {
            $teamPickerFilter.classList.toggle('hidden', cachedTeams.length <= 8);
        }
        const filterText = $teamPickerFilter ? $teamPickerFilter.value.trim().toLowerCase() : '';
        const visibleTeams = filterText
            ? cachedTeams.filter((t) => String(t.name || '').toLowerCase().includes(filterText))
            : cachedTeams;

        $teamPicker.classList.remove('hidden');
        $teamPickerList.innerHTML = '';
        visibleTeams.forEach((t) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'w-full bg-bg-primary border border-border rounded-xl px-4 py-3 text-left text-text-primary font-semibold transition-all active:scale-95';
            btn.style.display = 'flex';
            btn.style.alignItems = 'center';
            btn.style.justifyContent = 'space-between';
            btn.style.borderLeft = '4px solid ' + (t.color || '#ae0052');
            if (t.taken) {
                btn.style.opacity = '0.55';
            }

            const nameSpan = document.createElement('span');
            nameSpan.textContent = t.name;
            btn.appendChild(nameSpan);

            const statusSpan = document.createElement('span');
            statusSpan.className = 'text-xs';
            statusSpan.style.opacity = t.taken ? '0.75' : '0.85';
            statusSpan.textContent = t.taken ? 'In Use' : cachedJoinLocked ? 'Locked' : 'Tap to Join';
            btn.appendChild(statusSpan);

            btn.addEventListener('click', () => joinWithTeamName(t.name));
            $teamPickerList.appendChild(btn);
        });
    }

    function showError(msg) {
        $joinError.textContent = msg;
        $joinError.classList.remove('hidden');
        $teamInput.classList.add('ring-2', 'ring-danger');
        setTimeout(() => {
            $teamInput.classList.remove('ring-2', 'ring-danger');
        }, 1500);
    }

    // Auto-rejoin with saved team name
    function autoRejoin(name) {
        socket.emit(EVENTS.PLAYER_JOIN, { teamName: name, clientToken }, (result) => {
            if (result.success) {
                teamName = result.teamName;
                $teamLabel.textContent = teamName;
                updateTeamScore();
                $joinScreen.classList.add('hidden');
                $buzzerScreen.classList.remove('hidden');
            } else {
                // Saved name no longer valid, clear and show join screen
                localStorage.removeItem('zenith-team');
            }
        });
    }

    // ── Buzzer State ──
    function updateBuzzerState(data) {
        const state = typeof data === 'string' ? data : data.state;
        const isReopen = !!(data && data.reopen);
        const excluded = Array.isArray(data && data.excludedTeams)
            ? data.excludedTeams.map((n) => String(n || '').trim().toLowerCase())
            : [];

        if (state === EVENTS.ROUND_OPEN) {
            if (isReopen) {
                const isExcluded = teamName && excluded.includes(teamName.trim().toLowerCase());
                $rankDisplay.classList.add('hidden');
                if (isExcluded) {
                    hasBuzzed = true;
                    $btnBuzz.disabled = true;
                    $btnBuzz.classList.remove('animate-buzzer-pulse');
                    $statusMsg.innerHTML = '<p class="text-danger text-lg font-semibold">Locked out for this clue</p>';
                    return;
                }
                hasBuzzed = false;
            }
            if (!hasBuzzed) {
                $btnBuzz.disabled = false;
                $btnBuzz.classList.add('animate-buzzer-pulse');
                $statusMsg.innerHTML = '<p class="text-success text-xl font-bold animate-pulse">BUZZ NOW!</p>';
                // Vibrate on mobile if available
                if (navigator.vibrate) navigator.vibrate(200);
            }
        } else if (state === EVENTS.ROUND_CLOSED) {
            $btnBuzz.disabled = true;
            $btnBuzz.classList.remove('animate-buzzer-pulse');
            if (!hasBuzzed) {
                $statusMsg.innerHTML = '<p class="text-danger text-lg font-semibold">Round closed</p>';
            }
        } else if (state === EVENTS.ROUND_IDLE) {
            $btnBuzz.disabled = true;
            $btnBuzz.classList.remove('animate-buzzer-pulse');
            hasBuzzed = false;
            $rankDisplay.classList.add('hidden');
            $statusMsg.innerHTML = '<p class="text-text-muted text-lg">Waiting for round to start...</p>';
        }
    }

    function doBuzz() {
        if (hasBuzzed) return;
        hasBuzzed = true;
        $btnBuzz.disabled = true;
        $btnBuzz.classList.remove('animate-buzzer-pulse');
        $btnBuzz.classList.add('animate-buzzer-press');
        $statusMsg.innerHTML = '<p class="text-accent text-lg font-semibold">Buzzed! Waiting for rank...</p>';

        socket.emit(EVENTS.PLAYER_BUZZ);

        // Vibrate feedback
        if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
    }

    function showRank(rank) {
        $rankDisplay.classList.remove('hidden');
        $rankDisplay.querySelector('div').classList.remove('animate-rank-pop');
        // Trigger reflow
        void $rankDisplay.offsetWidth;
        $rankDisplay.querySelector('div').classList.add('animate-rank-pop');

        if (rank === 1) {
            $rankIcon.textContent = '★';
            $rankIcon.className = 'text-6xl block mb-2 text-rank-gold';
            $rankText.textContent = '1st Place!';
            $rankText.className = 'text-3xl font-bold text-rank-gold';
        } else if (rank === 2) {
            $rankIcon.textContent = '★';
            $rankIcon.className = 'text-5xl block mb-2 text-text-secondary';
            $rankText.textContent = '2nd Place';
            $rankText.className = 'text-2xl font-bold text-text-secondary';
        } else if (rank === 3) {
            $rankIcon.textContent = '★';
            $rankIcon.className = 'text-5xl block mb-2 text-warning';
            $rankText.textContent = '3rd Place';
            $rankText.className = 'text-2xl font-bold text-warning';
        } else {
            $rankIcon.textContent = '';
            $rankIcon.className = 'text-5xl block mb-2';
            $rankText.textContent = `#${rank}`;
            $rankText.className = 'text-2xl font-bold text-text-primary';
        }

        $statusMsg.innerHTML = `<p class="text-accent text-lg font-semibold">You buzzed!</p>`;
    }

    // ── Event Listeners ──
    $btnJoin.addEventListener('click', doJoin);
    if ($teamPickerFilter) {
        $teamPickerFilter.addEventListener('input', () => renderTeamPicker(cachedTeams, cachedJoinLocked));
    }
    $teamInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') doJoin();
    });
    $btnBuzz.addEventListener('click', doBuzz);

    // Name change UI
    document.getElementById('btn-edit-name').addEventListener('click', () => {
        const $form = document.getElementById('name-change-form');
        $form.classList.toggle('hidden');
        if (!$form.classList.contains('hidden')) {
            document.getElementById('new-name-input').focus();
        }
    });

    document.getElementById('btn-cancel-name-change').addEventListener('click', () => {
        document.getElementById('name-change-form').classList.add('hidden');
        document.getElementById('name-change-status').classList.add('hidden');
    });

    document.getElementById('btn-submit-name-change').addEventListener('click', () => {
        const newName = document.getElementById('new-name-input').value.trim();
        if (!newName) return;
        const $status = document.getElementById('name-change-status');
        $status.textContent = 'Waiting for admin approval...';
        $status.className = 'text-xs text-center text-warning';
        $status.classList.remove('hidden');
        socket.emit(EVENTS.PLAYER_REQUEST_NAME_CHANGE, { newName });
    });

    // ── Boot ──
    connect();
})();
