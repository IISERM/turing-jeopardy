/**
 * Adapted from Zenith Buzzer (https://github.com/Mohammed-Asfar/zenith-buzzer)
 * Licensed under the MIT License - see buzzer-server/LICENSE for full text.
 * Modified for Turing Jeopardy (standalone Node/Socket.IO integration & custom UI).
 */

// Shared Socket.IO event name constants
// Used by both server, admin, and player to avoid typos

module.exports = {
  // Admin → Server
  ADMIN_OPEN_BUZZER: 'admin:openBuzzer',
  ADMIN_REOPEN_BUZZER: 'admin:reopenBuzzer',
  ADMIN_CLOSE_BUZZER: 'admin:closeBuzzer',
  ADMIN_RESET_ROUND: 'admin:resetRound',
  ADMIN_NEXT_ROUND: 'admin:nextRound',
  ADMIN_REMOVE_PLAYER: 'admin:removePlayer',
  ADMIN_LOCK_JOINS: 'admin:lockJoins',
  ADMIN_CLEAR_PLAYERS: 'admin:clearPlayers',
  ADMIN_APPROVE_NAME_CHANGE: 'admin:approveNameChange',
  ADMIN_DENY_NAME_CHANGE: 'admin:denyNameChange',
  ADMIN_RENAME_PLAYER: 'admin:renamePlayer',
  ADMIN_SYNC_TEAMS: 'admin:syncTeams',
  ADMIN_SET_MODE: 'admin:setMode',
  ADMIN_CLEAR_FINAL_ANSWERS: 'admin:clearFinalAnswers',
  ADMIN_CLEAR_FINAL_WAGERS: 'admin:clearFinalWagers',

  // Player → Server
  PLAYER_JOIN: 'player:join',
  PLAYER_BUZZ: 'player:buzz',
  PLAYER_REQUEST_NAME_CHANGE: 'player:requestNameChange',
  PLAYER_SUBMIT_FINAL_ANSWER: 'player:submitFinalAnswer',
  PLAYER_SUBMIT_FINAL_WAGER: 'player:submitFinalWager',

  // Server → Admin
  SERVER_PLAYER_JOINED: 'server:playerJoined',
  SERVER_PLAYER_LEFT: 'server:playerLeft',
  SERVER_BUZZ_RECEIVED: 'server:buzzReceived',
  SERVER_ROUND_STATE: 'server:roundState',
  SERVER_PLAYER_LIST: 'server:playerList',
  SERVER_NAME_CHANGE_REQUEST: 'server:nameChangeRequest',
  SERVER_INFO: 'server:info',
  SERVER_FINAL_ANSWERS: 'server:finalAnswers',
  SERVER_FINAL_WAGERS: 'server:finalWagers',

  // Server → Player
  SERVER_JOIN_RESULT: 'server:joinResult',
  SERVER_BUZZ_RANK: 'server:buzzRank',
  SERVER_NAME_CHANGE_RESULT: 'server:nameChangeResult',
  SERVER_TEAM_LIST: 'server:teamList',

  // Round states
  ROUND_IDLE: 'IDLE',
  ROUND_OPEN: 'OPEN',
  ROUND_CLOSED: 'CLOSED',

  // Player interaction modes
  MODE_BUZZER: 'BUZZER',
  MODE_FINAL_WAGER: 'FINAL_WAGER',
  MODE_FINAL_INPUT: 'FINAL_INPUT',
};
