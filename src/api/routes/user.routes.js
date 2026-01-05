const express = require('express');
const router = express.Router();
const { upload } = require('../../config/cloudinary');
const { 
  register, 
  login, 
  getProfile,
  updateProfile,
  updateFavoriteGames,
  getFavoriteGames,
  getAllUsers,
  changeUserRole,
  deleteAccount
} = require('../controllers/user.controller');
const { authenticate } = require('../../middlewares/auth.middleware');
const { isAdmin } = require('../../middlewares/checkRole.middleware');

// Públicas
router.post('/register', upload.single('image'), register); // 🆕 CON MULTER
router.post('/login', login);

// Protegidas (usuario autenticado)
router.get('/profile', authenticate, getProfile);
router.put('/profile', authenticate, upload.single('image'), updateProfile); // 🆕 NUEVO
router.get('/favorites', authenticate, getFavoriteGames);
router.post('/favorites', authenticate, updateFavoriteGames);
router.delete('/favorites/:gameId', authenticate, updateFavoriteGames);
router.delete('/:id', authenticate, deleteAccount);

// Solo admin
router.get('/', authenticate, isAdmin, getAllUsers);
router.put('/:id/role', authenticate, isAdmin, changeUserRole);

module.exports = router;