const Game = require('../models/game.model');

// Crear juego (solo admin)
const createGame = async (req, res) => {
  try {
    const game = new Game(req.body);
    await game.save();

    res.status(201).json({
      message: 'Juego creado exitosamente',
      game
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al crear juego', error: error.message });
  }
};

// Ver todos los juegos
const getAllGames = async (req, res) => {
  try {
    const { genre, platform } = req.query;
    const filter = {};

    if (genre) filter.genre = genre;
    if (platform) filter.platform = platform;

    const games = await Game.find(filter);

    res.json({
      count: games.length,
      games
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener juegos', error: error.message });
  }
};

// Ver un juego por ID
const getGameById = async (req, res) => {
  try {
    const game = await Game.findById(req.params.id);

    if (!game) {
      return res.status(404).json({ message: 'Juego no encontrado' });
    }

    res.json(game);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener juego', error: error.message });
  }
};

// Actualizar juego (solo admin)
const updateGame = async (req, res) => {
  try {
    const game = await Game.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!game) {
      return res.status(404).json({ message: 'Juego no encontrado' });
    }

    res.json({
      message: 'Juego actualizado exitosamente',
      game
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al actualizar juego', error: error.message });
  }
};

// Eliminar juego (solo admin)
const deleteGame = async (req, res) => {
  try {
    const game = await Game.findByIdAndDelete(req.params.id);

    if (!game) {
      return res.status(404).json({ message: 'Juego no encontrado' });
    }

    res.json({ message: 'Juego eliminado exitosamente' });
  } catch (error) {
    res.status(500).json({ message: 'Error al eliminar juego', error: error.message });
  }
};

module.exports = {
  createGame,
  getAllGames,
  getGameById,
  updateGame,
  deleteGame
};