/**
 * Adapted from Zenith Buzzer (https://github.com/Mohammed-Asfar/zenith-buzzer)
 * Licensed under the MIT License - see buzzer-server/LICENSE for full text.
 * Modified for Turing Jeopardy (standalone Node/Socket.IO integration & custom UI).
 */

// Standalone Express + Socket.IO server
const express = require('express');
const http = require('http');
const os = require('os');
const path = require('path');
const cors = require('cors');
const { Server } = require('socket.io');
const Session = require('./session');
const EVENTS = require('../src/shared/events.js');

/**
 * Get the host machine's local LAN IPv4 address
 * @returns {string}
 */
function getLocalIPv4() {
    const interfaces = os.networkInterfaces();
    const candidates = [];

    for (const name of Object.keys(interfaces)) {
        for (const iface of interfaces[name] || []) {
            const isIPv4 = iface.family === 'IPv4' || iface.family === 4;
            if (isIPv4 && !iface.internal) {
                candidates.push(iface.address);
            }
        }
    }

    const privateLan = candidates.find((ip) =>
        /^192\.168\./.test(ip) ||
        /^10\./.test(ip) ||
        /^172\.(1[6-9]|2\d|3[01])\./.test(ip)
    );

    return privateLan || candidates[0] || '127.0.0.1';
}

function isHostMachineAddress(address = '') {
    const clean = String(address).replace(/^::ffff:/, '');
    if (clean === '127.0.0.1' || clean === '::1' || clean === 'localhost') return true;
    const interfaces = os.networkInterfaces();
    for (const name of Object.keys(interfaces)) {
        for (const iface of interfaces[name] || []) {
            if (iface.address === clean) return true;
        }
    }
    return false;
}

/**
 * Create and configure the Express + Socket.IO server
 * @returns {{ app, server, io, session }}
 */
function createServer() {
    const app = express();
    const server = http.createServer(app);
    const io = new Server(server, {
        cors: {
            origin: '*',
            methods: ['GET', 'POST'],
        },
    });
    const session = new Session();
    const pendingNameChanges = new Map(); // requestId → { socketId, oldName, newName }
    const lastRenameAt = new Map();       // socketId → timestamp ms

    const getServerInfo = () => {
        const addr = server.address();
        const port = addr && typeof addr === 'object' ? addr.port : (parseInt(process.env.PORT, 10) || 3000);
        const lanIp = getLocalIPv4();
        return {
            port,
            lanIp,
            playerUrl: `http://${lanIp}:${port}`,
        };
    };

    // ── Middleware & Static files ──
    app.use(cors({ origin: '*' }));

    app.get('/health', (_req, res) => {
        res.json({ ok: true, service: 'turing-buzzer', ...getServerInfo() });
    });

    // Serve player pages
    app.use(express.static(path.join(__dirname, 'public-player')));

    // Serve shared assets (logo, etc.) if present
    app.use('/assets', express.static(path.join(__dirname, 'public-player', 'assets')));

    // Serve socket.io-client bundle so players can connect offline
    app.use(
        '/socket.io-client',
        express.static(
            path.join(__dirname, 'node_modules', 'socket.io-client', 'dist')
        )
    );

    // ── Socket.IO ──

    // Admin namespace (restricted to host machine addresses unless ALLOW_REMOTE_ADMIN=true)
    const adminNsp = io.of('/admin');
    const playerNsp = io.of('/player');
    const emitTeamListToPlayers = () => {
        playerNsp.emit(EVENTS.SERVER_TEAM_LIST, {
            teams: session.getAllowedTeams(),
            joinLocked: session.joinLocked,
        });
    };

    adminNsp.use((socket, next) => {
        if (process.env.ALLOW_REMOTE_ADMIN === 'true' || isHostMachineAddress(socket.handshake.address)) {
            return next();
        }
        return next(new Error('Unauthorized: /admin restricted to host machine'));
    });

    adminNsp.on('connection', (socket) => {
        console.log('[Admin] Connected:', socket.id);

        // Send current state on connect
        socket.emit(EVENTS.SERVER_INFO, getServerInfo());
        socket.emit(EVENTS.SERVER_ROUND_STATE, session.getRoundState());
        socket.emit(EVENTS.SERVER_PLAYER_LIST, session.getPlayerList());
        socket.emit(EVENTS.SERVER_FINAL_ANSWERS, session.getFinalAnswers());
        socket.emit(EVENTS.SERVER_FINAL_WAGERS, session.getFinalWagers());

        // Sync official teams from Host console
        socket.on(EVENTS.ADMIN_SYNC_TEAMS, ({ teams } = {}) => {
            const { removed, renamed, wagersClamped } = session.setAllowedTeams(teams);
            for (const item of removed) {
                const playerSocket = playerNsp.sockets.get(item.socketId);
                if (playerSocket) {
                    playerSocket.emit('server:kicked');
                    playerSocket.disconnect(true);
                }
            }
            for (const item of renamed) {
                const playerSocket = playerNsp.sockets.get(item.socketId);
                if (playerSocket) {
                    playerSocket.emit(EVENTS.SERVER_NAME_CHANGE_RESULT, {
                        approved: true,
                        newName: item.newName,
                    });
                }
            }
            if (removed.length > 0 || renamed.length > 0) {
                adminNsp.emit(EVENTS.SERVER_PLAYER_LIST, session.getPlayerList());
                adminNsp.emit(EVENTS.SERVER_ROUND_STATE, session.getRoundState());
            }
            if (wagersClamped || renamed.length > 0) {
                adminNsp.emit(EVENTS.SERVER_FINAL_WAGERS, session.getFinalWagers());
            }
            emitTeamListToPlayers();
        });

        // Mode & Final Jeopardy controls
        socket.on(EVENTS.ADMIN_SET_MODE, ({ mode, finalWagerOpen, finalInputOpen } = {}) => {
            const isOpen = mode === EVENTS.MODE_FINAL_WAGER ? finalWagerOpen : finalInputOpen;
            session.setMode(mode, isOpen);
            playerNsp.emit(EVENTS.SERVER_ROUND_STATE, {
                state: session.roundState,
                roundNumber: session.roundNumber,
                mode: session.mode,
                finalWagerOpen: session.finalWagerOpen,
                finalInputOpen: session.finalInputOpen,
            });
            adminNsp.emit(EVENTS.SERVER_ROUND_STATE, session.getRoundState());
            adminNsp.emit(EVENTS.SERVER_FINAL_WAGERS, session.getFinalWagers());
            adminNsp.emit(EVENTS.SERVER_FINAL_ANSWERS, session.getFinalAnswers());
        });

        socket.on(EVENTS.ADMIN_CLEAR_FINAL_WAGERS, () => {
            session.clearFinalWagers();
            adminNsp.emit(EVENTS.SERVER_FINAL_WAGERS, session.getFinalWagers());
        });

        socket.on(EVENTS.ADMIN_CLEAR_FINAL_ANSWERS, () => {
            session.clearFinalAnswers();
            adminNsp.emit(EVENTS.SERVER_FINAL_ANSWERS, session.getFinalAnswers());
        });

        // Round controls
        socket.on(EVENTS.ADMIN_OPEN_BUZZER, () => {
            if (session.mode !== EVENTS.MODE_BUZZER) return;
            if (session.openBuzzer()) {
                playerNsp.emit(EVENTS.SERVER_ROUND_STATE, {
                    state: EVENTS.ROUND_OPEN,
                    mode: session.mode,
                    finalWagerOpen: session.finalWagerOpen,
                    finalInputOpen: session.finalInputOpen,
                });
                adminNsp.emit(EVENTS.SERVER_ROUND_STATE, session.getRoundState());
            }
        });

        socket.on(EVENTS.ADMIN_REOPEN_BUZZER, ({ excludedTeams } = {}) => {
            if (session.mode !== EVENTS.MODE_BUZZER) return;
            if (session.reopenBuzzer(excludedTeams)) {
                playerNsp.emit(EVENTS.SERVER_ROUND_STATE, {
                    state: EVENTS.ROUND_OPEN,
                    reopen: true,
                    excludedTeams: Array.isArray(excludedTeams) ? excludedTeams : [],
                    mode: session.mode,
                    finalWagerOpen: session.finalWagerOpen,
                    finalInputOpen: session.finalInputOpen,
                });
                adminNsp.emit(EVENTS.SERVER_ROUND_STATE, session.getRoundState());
                adminNsp.emit(EVENTS.SERVER_PLAYER_LIST, session.getPlayerList());
            }
        });

        socket.on(EVENTS.ADMIN_CLOSE_BUZZER, () => {
            if (session.closeBuzzer()) {
                io.of('/player').emit(EVENTS.SERVER_ROUND_STATE, {
                    state: EVENTS.ROUND_CLOSED,
                    mode: session.mode,
                    finalWagerOpen: session.finalWagerOpen,
                    finalInputOpen: session.finalInputOpen,
                });
                adminNsp.emit(EVENTS.SERVER_ROUND_STATE, session.getRoundState());
            }
        });

        socket.on(EVENTS.ADMIN_RESET_ROUND, () => {
            if (session.resetRound()) {
                io.of('/player').emit(EVENTS.SERVER_ROUND_STATE, {
                    state: EVENTS.ROUND_IDLE,
                    mode: session.mode,
                    finalWagerOpen: session.finalWagerOpen,
                    finalInputOpen: session.finalInputOpen,
                });
                adminNsp.emit(EVENTS.SERVER_ROUND_STATE, session.getRoundState());
                adminNsp.emit(EVENTS.SERVER_PLAYER_LIST, session.getPlayerList());
            }
        });

        socket.on(EVENTS.ADMIN_NEXT_ROUND, () => {
            const newRound = session.nextRound();
            io.of('/player').emit(EVENTS.SERVER_ROUND_STATE, {
                state: EVENTS.ROUND_IDLE,
                roundNumber: newRound,
                mode: session.mode,
                finalWagerOpen: session.finalWagerOpen,
                finalInputOpen: session.finalInputOpen,
            });
            adminNsp.emit(EVENTS.SERVER_ROUND_STATE, session.getRoundState());
            adminNsp.emit(EVENTS.SERVER_PLAYER_LIST, session.getPlayerList());
        });

        // Player management
        socket.on(EVENTS.ADMIN_REMOVE_PLAYER, ({ teamName }) => {
            const removed = session.removePlayerByName(teamName);
            if (removed) {
                // Disconnect the player's socket
                const playerSocket = playerNsp.sockets.get(removed.socketId);
                if (playerSocket) {
                    playerSocket.emit('server:kicked');
                    playerSocket.disconnect(true);
                }
                adminNsp.emit(EVENTS.SERVER_PLAYER_LIST, session.getPlayerList());
                emitTeamListToPlayers();
            }
        });

        socket.on(EVENTS.ADMIN_LOCK_JOINS, ({ locked } = {}, callback) => {
            session.setJoinLocked(!!locked);
            adminNsp.emit(EVENTS.SERVER_ROUND_STATE, session.getRoundState());
            emitTeamListToPlayers();
            if (typeof callback === 'function') {
                callback({ joinLocked: session.joinLocked });
            }
        });

        socket.on(EVENTS.ADMIN_CLEAR_PLAYERS, () => {
            playerNsp.disconnectSockets(true);
            session.clearPlayers();
            adminNsp.emit(EVENTS.SERVER_PLAYER_LIST, session.getPlayerList());
            adminNsp.emit(EVENTS.SERVER_FINAL_WAGERS, session.getFinalWagers());
            adminNsp.emit(EVENTS.SERVER_FINAL_ANSWERS, session.getFinalAnswers());
            emitTeamListToPlayers();
        });

        // Name change approve/deny
        socket.on(EVENTS.ADMIN_APPROVE_NAME_CHANGE, ({ requestId }) => {
            const req = pendingNameChanges.get(requestId);
            if (!req) return;
            pendingNameChanges.delete(requestId);

            const result = session.renamePlayer(req.socketId, req.newName);
            const playerSocket = io.of('/player').sockets.get(req.socketId);

            if (result.success) {
                if (playerSocket) {
                    playerSocket.emit(EVENTS.SERVER_NAME_CHANGE_RESULT, {
                        approved: true, newName: result.newName,
                    });
                }
                adminNsp.emit(EVENTS.SERVER_PLAYER_LIST, session.getPlayerList());
                adminNsp.emit(EVENTS.SERVER_ROUND_STATE, session.getRoundState());
                adminNsp.emit(EVENTS.SERVER_FINAL_ANSWERS, session.getFinalAnswers());
                adminNsp.emit(EVENTS.SERVER_FINAL_WAGERS, session.getFinalWagers());
                emitTeamListToPlayers();
            } else {
                if (playerSocket) {
                    playerSocket.emit(EVENTS.SERVER_NAME_CHANGE_RESULT, {
                        approved: false, reason: result.error || 'Failed',
                    });
                }
            }
        });

        socket.on(EVENTS.ADMIN_DENY_NAME_CHANGE, ({ requestId }) => {
            const req = pendingNameChanges.get(requestId);
            if (!req) return;
            pendingNameChanges.delete(requestId);

            const playerSocket = io.of('/player').sockets.get(req.socketId);
            if (playerSocket) {
                playerSocket.emit(EVENTS.SERVER_NAME_CHANGE_RESULT, {
                    approved: false, reason: 'Denied by admin',
                });
            }
        });

        // Direct host rename/link to match a board team
        socket.on(EVENTS.ADMIN_RENAME_PLAYER, ({ socketId, oldName, newName } = {}, callback) => {
            let targetSid = socketId;
            if (!session.getPlayerBySocketId(targetSid) && oldName) {
                const match = session.getPlayerList().find(
                    (p) => p.teamName.toLowerCase() === String(oldName).trim().toLowerCase()
                );
                if (match) targetSid = match.socketId;
            }
            const result = session.renamePlayer(targetSid, newName);
            const playerSocket = playerNsp.sockets.get(targetSid);

            if (result.success) {
                if (playerSocket) {
                    playerSocket.emit(EVENTS.SERVER_NAME_CHANGE_RESULT, {
                        approved: true,
                        newName: result.newName,
                    });
                }
                adminNsp.emit(EVENTS.SERVER_PLAYER_LIST, session.getPlayerList());
                adminNsp.emit(EVENTS.SERVER_ROUND_STATE, session.getRoundState());
                adminNsp.emit(EVENTS.SERVER_FINAL_ANSWERS, session.getFinalAnswers());
                adminNsp.emit(EVENTS.SERVER_FINAL_WAGERS, session.getFinalWagers());
                emitTeamListToPlayers();
            }
            if (typeof callback === 'function') {
                callback(result);
            }
        });

        // Export
        socket.on('admin:getSessionData', (callback) => {
            if (typeof callback === 'function') {
                callback(session.getSessionData());
            }
        });
    });

    // Player namespace
    playerNsp.on('connection', (socket) => {
        console.log('[Player] Connected:', socket.id);

        // Send current round state and synced team picker list
        socket.emit(EVENTS.SERVER_ROUND_STATE, {
            state: session.roundState,
            roundNumber: session.roundNumber,
            mode: session.mode,
            finalWagerOpen: session.finalWagerOpen,
            finalInputOpen: session.finalInputOpen,
        });
        socket.emit(EVENTS.SERVER_TEAM_LIST, {
            teams: session.getAllowedTeams(),
            joinLocked: session.joinLocked,
        });

        // Join
        socket.on(EVENTS.PLAYER_JOIN, ({ teamName, clientToken } = {}, callback) => {
            const result = session.addPlayer(socket.id, teamName, clientToken);
            if (typeof callback === 'function') {
                callback(result);
            }
            if (result.success) {
                adminNsp.emit(EVENTS.SERVER_PLAYER_JOINED, {
                    teamName: result.teamName,
                    joinOrder: result.joinOrder,
                });
                adminNsp.emit(EVENTS.SERVER_PLAYER_LIST, session.getPlayerList());
                emitTeamListToPlayers();
            }
        });

        // Buzz
        socket.on(EVENTS.PLAYER_BUZZ, () => {
            const result = session.recordBuzz(socket.id);
            if (result.success) {
                // Tell the player their rank
                socket.emit(EVENTS.SERVER_BUZZ_RANK, { rank: result.rank });
                // Tell admin about the buzz
                adminNsp.emit(EVENTS.SERVER_BUZZ_RECEIVED, {
                    teamName: result.teamName,
                    rank: result.rank,
                    timestamp: result.timestamp,
                    reactionMs: result.reactionMs,
                    suspicious: result.suspicious,
                });
                // Send updated round state so rankings refresh in real-time
                adminNsp.emit(EVENTS.SERVER_ROUND_STATE, session.getRoundState());
                // Update player list so BUZZED indicator shows
                adminNsp.emit(EVENTS.SERVER_PLAYER_LIST, session.getPlayerList());
            }
        });

        // Final Jeopardy text answer submission
        socket.on(EVENTS.PLAYER_SUBMIT_FINAL_ANSWER, ({ answer } = {}, callback) => {
            const result = session.recordFinalAnswer(socket.id, answer);
            if (typeof callback === 'function') {
                callback(result);
            }
            if (result.success) {
                adminNsp.emit(EVENTS.SERVER_FINAL_ANSWERS, session.getFinalAnswers());
            }
        });

        // Final Jeopardy wager submission (strict server-side anti-cheat)
        socket.on(EVENTS.PLAYER_SUBMIT_FINAL_WAGER, ({ wager } = {}, callback) => {
            const result = session.recordFinalWager(socket.id, wager);
            if (typeof callback === 'function') {
                callback(result);
            }
            if (result.success) {
                adminNsp.emit(EVENTS.SERVER_FINAL_WAGERS, session.getFinalWagers());
            }
        });

        // Disconnect
        socket.on('disconnect', () => {
            const player = session.setPlayerOffline(socket.id);
            if (player) {
                adminNsp.emit(EVENTS.SERVER_PLAYER_LEFT, { teamName: player.teamName });
                adminNsp.emit(EVENTS.SERVER_PLAYER_LIST, session.getPlayerList());
                emitTeamListToPlayers();
            }
        });

        // Name change request (throttled: max 1 active pending request & 5s cooldown per socket)
        socket.on(EVENTS.PLAYER_REQUEST_NAME_CHANGE, ({ newName } = {}) => {
            const player = session.getPlayerBySocketId(socket.id);
            if (!player) return;

            for (const req of pendingNameChanges.values()) {
                if (req.socketId === socket.id) {
                    socket.emit(EVENTS.SERVER_NAME_CHANGE_RESULT, {
                        approved: false, reason: 'A rename request is already pending.',
                    });
                    return;
                }
            }

            const now = Date.now();
            const last = lastRenameAt.get(socket.id) || 0;
            if (now - last < 5000) {
                socket.emit(EVENTS.SERVER_NAME_CHANGE_RESULT, {
                    approved: false, reason: 'Please wait a few seconds before trying again.',
                });
                return;
            }
            lastRenameAt.set(socket.id, now);

            const trimmed = (newName || '').trim();
            if (!trimmed || trimmed.length > 30) {
                socket.emit(EVENTS.SERVER_NAME_CHANGE_RESULT, {
                    approved: false, reason: 'Invalid name',
                });
                return;
            }

            const requestId = Date.now() + '_' + Math.random().toString(36).substr(2, 6);
            pendingNameChanges.set(requestId, {
                socketId: socket.id,
                oldName: player.teamName,
                newName: trimmed,
            });

            adminNsp.emit(EVENTS.SERVER_NAME_CHANGE_REQUEST, {
                requestId,
                oldName: player.teamName,
                newName: trimmed,
            });
        });
    });

    return { app, server, io, session };
}

/**
 * Start listening on the given port, with fallback
 */
function startServer(serverObj, port = 3000, maxRetries = 10) {
    return new Promise((resolve, reject) => {
        let currentPort = port;
        let retries = 0;

        function tryListen() {
            const onError = (err) => {
                serverObj.server.removeListener('listening', onListening);
                if (err.code === 'EADDRINUSE' && retries < maxRetries) {
                    retries++;
                    currentPort++;
                    console.log(`[Server] Port ${currentPort - 1} in use, trying ${currentPort}...`);
                    tryListen();
                } else {
                    reject(err);
                }
            };

            const onListening = () => {
                serverObj.server.removeListener('error', onError);
                const lanIp = getLocalIPv4();
                const playerUrl = `http://${lanIp}:${currentPort}`;
                console.log(`[Server] Buzzer server listening on port ${currentPort}`);
                console.log(`[Server] Local URL:       http://localhost:${currentPort}`);
                console.log(`[Server] Local LAN IP:    ${lanIp}`);
                console.log(`[Server] Player Join URL: ${playerUrl}`);
                resolve({ port: currentPort, lanIp, playerUrl });
            };

            serverObj.server.once('error', onError);
            serverObj.server.once('listening', onListening);
            serverObj.server.listen(currentPort);
        }

        tryListen();
    });
}

if (require.main === module) {
    const port = parseInt(process.env.PORT, 10) || 3000;
    const serverObj = createServer();

    startServer(serverObj, port).catch((err) => {
        console.error('[Server] Failed to start:', err);
        process.exit(1);
    });

    const shutdown = () => {
        console.log('\n[Server] Shutting down...');
        serverObj.io.close(() => {
            serverObj.server.close(() => process.exit(0));
        });
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
}

module.exports = { createServer, startServer, getLocalIPv4 };
