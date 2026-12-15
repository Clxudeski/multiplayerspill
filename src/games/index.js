'use strict';

const { MafiaGame } = require('./mafia');
const { HotPotatoGame } = require('./hotPotato');
const { LastAnswerGame } = require('./lastAnswer');

const MODES = {
  [MafiaGame.id]: MafiaGame,
  [HotPotatoGame.id]: HotPotatoGame,
  [LastAnswerGame.id]: LastAnswerGame,
};

const DEFAULT_MODE = MafiaGame.id;

const MODE_LIST = Object.values(MODES).map((M) => ({
  id: M.id,
  title: M.title,
  emoji: M.emoji,
  description: M.description,
  minPlayers: M.minPlayers,
  maxPlayers: M.maxPlayers,
}));

module.exports = { MODES, DEFAULT_MODE, MODE_LIST };
