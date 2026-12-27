// Player interface — Socket.IO client + UI logic
(function () {
    'use strict';

    // ── Event Constants ──
    const EVENTS = {
        PLAYER_JOIN: 'player:join',
        PLAYER_BUZZ: 'player:buzz',
        PLAYER_SUBMIT_FINAL_ANSWER: 'player:submitFinalAnswer',
        PLAYER_SUBMIT_FINAL_WAGER: 'player:submitFinalWager',
        SERVER_JOIN_RESULT: 'server:joinResult',
        SERVER_ROUND_STATE: 'server:roundState',
        SERVER_BUZZ_RANK: 'server:buzzRank',
        PLAYER_REQUEST_NAME_CHANGE: 'player:requestNameChange',
        SERVER_NAME_CHANGE_RESULT: 'server:nameChangeResult',
        SERVER_TEAM_LIST: 'server:teamList',
        ROUND_IDLE: 'IDLE',
        ROUND_OPEN: 'OPEN',
        ROUND_CLOSED: 'CLOSED',
        MODE_BUZZER: 'BUZZER',
        MODE_FINAL_WAGER: 'FINAL_WAGER',
        MODE_FINAL_INPUT: 'FINAL_INPUT',
    };

    let socket;
    let teamName = '';
    let hasBuzzed = false;
    let currentMode = EVENTS.MODE_BUZZER;
    let finalWagerOpen = false;
    let finalInputOpen = false;
    let lastSubmittedWager = null;
    let lastSubmittedAnswer = '';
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
    const $finalWagerPanel = document.getElementById('final-wager-panel');
    const $finalWagerInput = document.getElementById('final-wager-input');
    const $btnSubmitFinalWager = document.getElementById('btn-submit-final-wager');
    const $finalWagerError = document.getElementById('final-wager-error');
    const $finalWagerSaved = document.getElementById('final-wager-saved');
    const $finalWagerSavedText = document.getElementById('final-wager-saved-text');
    const $finalWagerHint = document.getElementById('final-wager-hint');
    const $finalAnswerPanel = document.getElementById('final-answer-panel');
    const $finalAnswerInput = document.getElementById('final-answer-input');
    const $btnSubmitFinalAnswer = document.getElementById('btn-submit-final-answer');
    const $finalAnswerError = document.getElementById('final-answer-error');
    const $finalAnswerSaved = document.getElementById('final-answer-saved');
    const $finalAnswerSavedText = document.getElementById('final-answer-saved-text');
    const $finalAnswerHint = document.getElementById('final-answer-hint');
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
                if (typeof result.finalAnswer === 'string' && result.finalAnswer) {
                    setSavedFinalAnswer(result.finalAnswer);
                }
                if (typeof result.finalWager === 'number' && Number.isFinite(result.finalWager)) {
                    setSavedFinalWager(result.finalWager);
                }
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
        syncWagerBounds();
    }

    function getTeamMaxWager() {
        const normalized = teamName.trim().toLowerCase();
        const match = normalized
            ? cachedTeams.find((t) => String(t.name || '').trim().toLowerCase() === normalized)
            : null;
        if (!match || typeof match.score !== 'number' || !Number.isFinite(match.score)) {
            return null;
        }
        return Math.max(0, Math.floor(match.score));
    }

    function syncWagerBounds() {
        const maxWager = getTeamMaxWager();
        if ($finalWagerInput && maxWager !== null) {
            $finalWagerInput.max = String(maxWager);
        }
        if (lastSubmittedWager !== null && maxWager !== null && lastSubmittedWager > maxWager) {
            setSavedFinalWager(maxWager);
        }
        if (currentMode === EVENTS.MODE_FINAL_WAGER) {
            syncFinalWagerHint();
        }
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
                if (typeof result.finalAnswer === 'string' && result.finalAnswer) {
                    setSavedFinalAnswer(result.finalAnswer);
                }
                if (typeof result.finalWager === 'number' && Number.isFinite(result.finalWager)) {
                    setSavedFinalWager(result.finalWager);
                }
                updateTeamScore();
                $joinScreen.classList.add('hidden');
                $buzzerScreen.classList.remove('hidden');
            } else {
                // Saved name no longer valid, clear and show join screen
                localStorage.removeItem('zenith-team');
            }
        });
    }

    // ── Mode & Final Jeopardy Wager / Answer UI ──
    function setSavedFinalWager(wager) {
        if (typeof wager === 'number' && Number.isFinite(wager)) {
            lastSubmittedWager = wager;
        } else {
            lastSubmittedWager = null;
        }
        if ($finalWagerSaved && $finalWagerSavedText) {
            if (lastSubmittedWager !== null) {
                $finalWagerSavedText.textContent = 'Saved: ' + lastSubmittedWager.toLocaleString();
                $finalWagerSaved.classList.remove('hidden');
            } else {
                $finalWagerSavedText.textContent = '';
                $finalWagerSaved.classList.add('hidden');
            }
        }
        if ($finalWagerInput && lastSubmittedWager !== null && !$finalWagerInput.value.trim()) {
            $finalWagerInput.value = String(lastSubmittedWager);
        }
        syncFinalWagerLabel();
    }

    function syncFinalWagerLabel() {
        if (!$btnSubmitFinalWager) return;
        if (!finalWagerOpen) {
            $btnSubmitFinalWager.textContent = lastSubmittedWager !== null ? 'Locked' : 'Closed';
            return;
        }
        $btnSubmitFinalWager.textContent = lastSubmittedWager !== null ? 'Update' : 'Submit';
    }

    function syncFinalWagerHint() {
        if (!$finalWagerHint) return;
        const maxWager = getTeamMaxWager();
        if (!finalWagerOpen) {
            $finalWagerHint.textContent =
                lastSubmittedWager !== null ? 'Wagering closed — wager locked' : 'Waiting for wagering to open';
            return;
        }
        if (maxWager === null) {
            $finalWagerHint.textContent = 'Editable until wagering closes';
        } else if (maxWager === 0) {
            $finalWagerHint.textContent = 'Max: 0 · Editable until wagering closes';
        } else {
            $finalWagerHint.textContent = 'Max: ' + maxWager.toLocaleString() + ' · Editable until wagering closes';
        }
    }

    function showFinalWagerError(msg) {
        if (!$finalWagerError) return;
        $finalWagerError.textContent = msg;
        $finalWagerError.classList.remove('hidden');
    }

    function submitFinalWager() {
        if (currentMode !== EVENTS.MODE_FINAL_WAGER || !finalWagerOpen) return;
        if (!socket || !socket.connected) {
            showFinalWagerError('Not connected to server yet.');
            return;
        }
        const raw = $finalWagerInput ? $finalWagerInput.value.trim() : '';
        if (!/^\d+$/.test(raw)) {
            showFinalWagerError('Enter a whole number (0 or higher).');
            return;
        }
        const wager = Number(raw);
        const maxWager = getTeamMaxWager();
        if (!Number.isSafeInteger(wager) || wager < 0) {
            showFinalWagerError('Enter a valid non-negative whole number.');
            return;
        }
        if (maxWager !== null && wager > maxWager) {
            showFinalWagerError(
                maxWager === 0
                    ? 'With 0 or negative points, your max wager is 0.'
                    : 'Wager cannot exceed ' + maxWager.toLocaleString() + '.'
            );
            return;
        }
        if ($finalWagerError) $finalWagerError.classList.add('hidden');
        $btnSubmitFinalWager.disabled = true;
        $btnSubmitFinalWager.textContent = 'Saving...';

        socket.emit(EVENTS.PLAYER_SUBMIT_FINAL_WAGER, { wager }, (result) => {
            if (result && result.success) {
                setSavedFinalWager(result.wager);
                if (navigator.vibrate) navigator.vibrate(100);
                if ($finalWagerInput) $finalWagerInput.value = String(result.wager);
            } else {
                showFinalWagerError((result && result.error) || 'Could not submit wager.');
            }
            if ($btnSubmitFinalWager) {
                $btnSubmitFinalWager.disabled = !finalWagerOpen;
            }
            syncFinalWagerLabel();
            syncFinalWagerHint();
        });
    }

    function setSavedFinalAnswer(answer) {
        lastSubmittedAnswer = answer || '';
        if ($finalAnswerSaved && $finalAnswerSavedText) {
            if (lastSubmittedAnswer) {
                $finalAnswerSavedText.textContent = 'Saved: ' + lastSubmittedAnswer;
                $finalAnswerSaved.classList.remove('hidden');
            } else {
                $finalAnswerSavedText.textContent = '';
                $finalAnswerSaved.classList.add('hidden');
            }
        }
        if ($finalAnswerInput && lastSubmittedAnswer && !$finalAnswerInput.value.trim()) {
            $finalAnswerInput.value = lastSubmittedAnswer;
        }
        syncFinalSubmitLabel();
    }

    function syncFinalSubmitLabel() {
        if (!$btnSubmitFinalAnswer) return;
        if (!finalInputOpen) {
            $btnSubmitFinalAnswer.textContent = lastSubmittedAnswer ? 'Locked' : 'Closed';
            return;
        }
        $btnSubmitFinalAnswer.textContent = lastSubmittedAnswer ? 'Update' : 'Submit';
    }

    function renderModeUI() {
        const isWager = currentMode === EVENTS.MODE_FINAL_WAGER;
        const isFinal = currentMode === EVENTS.MODE_FINAL_INPUT;
        $buzzerScreen.setAttribute('data-mode', currentMode);
        $btnBuzz.classList.toggle('hidden', isWager || isFinal);
        if ($finalWagerPanel) {
            $finalWagerPanel.classList.toggle('hidden', !isWager);
        }
        if ($finalAnswerPanel) {
            $finalAnswerPanel.classList.toggle('hidden', !isFinal);
        }
        if (isWager) {
            $btnBuzz.disabled = true;
            $btnBuzz.classList.remove('animate-buzzer-pulse');
            $rankDisplay.classList.add('hidden');
            const maxWager = getTeamMaxWager();
            const linked = maxWager !== null;
            if ($finalWagerInput) {
                $finalWagerInput.disabled = !finalWagerOpen || !linked;
                if (linked) $finalWagerInput.max = String(maxWager);
            }
            if ($btnSubmitFinalWager) {
                $btnSubmitFinalWager.disabled = !finalWagerOpen || !linked;
            }
            if ($finalWagerError && linked) $finalWagerError.classList.add('hidden');
            syncFinalWagerLabel();
            syncFinalWagerHint();
            $statusMsg.innerHTML = '';
            $statusMsg.classList.add('hidden');
            if (!linked && finalWagerOpen) {
                showFinalWagerError('Team not linked to scoreboard. Ask the host.');
            }
        } else if (isFinal) {
            $btnBuzz.disabled = true;
            $btnBuzz.classList.remove('animate-buzzer-pulse');
            $rankDisplay.classList.add('hidden');
            if ($finalAnswerInput) $finalAnswerInput.disabled = !finalInputOpen;
            if ($btnSubmitFinalAnswer) $btnSubmitFinalAnswer.disabled = !finalInputOpen;
            syncFinalSubmitLabel();
            $statusMsg.innerHTML = '';
            $statusMsg.classList.add('hidden');
            if ($finalAnswerHint) {
                if (finalInputOpen) {
                    $finalAnswerHint.textContent = 'Editable until submissions close';
                } else {
                    $finalAnswerHint.textContent = lastSubmittedAnswer
                        ? 'Submissions closed — answer locked'
                        : 'Waiting for submissions to open';
                }
            }
        } else {
            $statusMsg.classList.remove('hidden');
        }
    }

    function showFinalAnswerError(msg) {
        if (!$finalAnswerError) return;
        $finalAnswerError.textContent = msg;
        $finalAnswerError.classList.remove('hidden');
    }

    function submitFinalAnswer() {
        if (currentMode !== EVENTS.MODE_FINAL_INPUT || !finalInputOpen) return;
        if (!socket || !socket.connected) {
            showFinalAnswerError('Not connected to server yet.');
            return;
        }
        const answer = $finalAnswerInput ? $finalAnswerInput.value.replace(/\s+/g, ' ').trim() : '';
        if (!answer) {
            showFinalAnswerError('Please type an answer first.');
            return;
        }
        if ($finalAnswerError) $finalAnswerError.classList.add('hidden');
        $btnSubmitFinalAnswer.disabled = true;
        $btnSubmitFinalAnswer.textContent = 'Submitting...';

        socket.emit(EVENTS.PLAYER_SUBMIT_FINAL_ANSWER, { answer }, (result) => {
            if (result && result.success) {
                setSavedFinalAnswer(result.answer);
                if (navigator.vibrate) navigator.vibrate(100);
                if ($finalAnswerInput) $finalAnswerInput.value = result.answer;
            } else {
                showFinalAnswerError((result && result.error) || 'Could not submit answer.');
            }
            if ($btnSubmitFinalAnswer) {
                $btnSubmitFinalAnswer.disabled = !finalInputOpen;
            }
            syncFinalSubmitLabel();
        });
    }

    // ── Buzzer State ──
    function updateBuzzerState(data) {
        const state = typeof data === 'string' ? data : data.state;
        const isReopen = !!(data && data.reopen);
        if (data && typeof data.mode === 'string') {
            currentMode =
                data.mode === EVENTS.MODE_FINAL_WAGER
                    ? EVENTS.MODE_FINAL_WAGER
                    : data.mode === EVENTS.MODE_FINAL_INPUT
                        ? EVENTS.MODE_FINAL_INPUT
                        : EVENTS.MODE_BUZZER;
        }
        if (data && typeof data.finalWagerOpen === 'boolean') {
            finalWagerOpen = data.finalWagerOpen;
        }
        if (data && typeof data.finalInputOpen === 'boolean') {
            finalInputOpen = data.finalInputOpen;
        }
        if (currentMode === EVENTS.MODE_FINAL_WAGER || currentMode === EVENTS.MODE_FINAL_INPUT) {
            renderModeUI();
            return;
        }
        renderModeUI();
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
    if ($btnSubmitFinalWager) {
        $btnSubmitFinalWager.addEventListener('click', submitFinalWager);
    }
    if ($finalWagerInput) {
        $finalWagerInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                submitFinalWager();
            }
        });
    }
    if ($btnSubmitFinalAnswer) {
        $btnSubmitFinalAnswer.addEventListener('click', submitFinalAnswer);
    }
    if ($finalAnswerInput) {
        $finalAnswerInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                submitFinalAnswer();
            }
        });
    }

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
