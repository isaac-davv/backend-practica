const express = require('express');
const router = express.Router();
const {
  createGame,
  getAllGames,
  getGameById,
  updateGame,
  deleteGame
} = require('../controllers/game.controller');
const { authenticate } = require('../../middlewares/auth.middleware');
const { isAdmin } = require('../../middlewares/checkRole.middleware');

// Rutas públicas
router.get('/', getAllGames);
router.get('/:id', getGameById);

// Rutas solo para admins
router.post('/', authenticate, isAdmin, createGame);
router.put('/:id', authenticate, isAdmin, updateGame);
router.delete('/:id', authenticate, isAdmin, deleteGame);

module.exports = router;