declare const EVENTS: {
  readonly ADMIN_OPEN_BUZZER: 'admin:openBuzzer';
  readonly ADMIN_REOPEN_BUZZER: 'admin:reopenBuzzer';
  readonly ADMIN_CLOSE_BUZZER: 'admin:closeBuzzer';
  readonly ADMIN_RESET_ROUND: 'admin:resetRound';
  readonly ADMIN_NEXT_ROUND: 'admin:nextRound';
  readonly ADMIN_REMOVE_PLAYER: 'admin:removePlayer';
  readonly ADMIN_LOCK_JOINS: 'admin:lockJoins';
  readonly ADMIN_CLEAR_PLAYERS: 'admin:clearPlayers';
  readonly ADMIN_APPROVE_NAME_CHANGE: 'admin:approveNameChange';
  readonly ADMIN_DENY_NAME_CHANGE: 'admin:denyNameChange';
  readonly ADMIN_RENAME_PLAYER: 'admin:renamePlayer';
  readonly ADMIN_SYNC_TEAMS: 'admin:syncTeams';
  readonly ADMIN_SET_MODE: 'admin:setMode';
  readonly ADMIN_CLEAR_FINAL_ANSWERS: 'admin:clearFinalAnswers';
  readonly ADMIN_CLEAR_FINAL_WAGERS: 'admin:clearFinalWagers';

  readonly PLAYER_JOIN: 'player:join';
  readonly PLAYER_BUZZ: 'player:buzz';
  readonly PLAYER_REQUEST_NAME_CHANGE: 'player:requestNameChange';
  readonly PLAYER_SUBMIT_FINAL_ANSWER: 'player:submitFinalAnswer';
  readonly PLAYER_SUBMIT_FINAL_WAGER: 'player:submitFinalWager';

  readonly SERVER_PLAYER_JOINED: 'server:playerJoined';
  readonly SERVER_PLAYER_LEFT: 'server:playerLeft';
  readonly SERVER_BUZZ_RECEIVED: 'server:buzzReceived';
  readonly SERVER_ROUND_STATE: 'server:roundState';
  readonly SERVER_PLAYER_LIST: 'server:playerList';
  readonly SERVER_NAME_CHANGE_REQUEST: 'server:nameChangeRequest';
  readonly SERVER_INFO: 'server:info';
  readonly SERVER_FINAL_ANSWERS: 'server:finalAnswers';
  readonly SERVER_FINAL_WAGERS: 'server:finalWagers';

  readonly SERVER_JOIN_RESULT: 'server:joinResult';
  readonly SERVER_BUZZ_RANK: 'server:buzzRank';
  readonly SERVER_NAME_CHANGE_RESULT: 'server:nameChangeResult';
  readonly SERVER_TEAM_LIST: 'server:teamList';

  readonly ROUND_IDLE: 'IDLE';
  readonly ROUND_OPEN: 'OPEN';
  readonly ROUND_CLOSED: 'CLOSED';

  readonly MODE_BUZZER: 'BUZZER';
  readonly MODE_FINAL_WAGER: 'FINAL_WAGER';
  readonly MODE_FINAL_INPUT: 'FINAL_INPUT';
};

export default EVENTS;
