const express = require('express');
const router = express.Router();
const { upload } = require('../../config/cloudinary');
const { 
  register, 
  login, 
  getProfile,
  updateUser,        
  getFavoriteGames,
  getAllUsers,
  changeUserRole,
  deleteAccount
} = require('../controllers/user.controller');
const { authenticate } = require('../../middlewares/auth.middleware');
const { isAdmin } = require('../../middlewares/checkRole.middleware');

// Públicas
router.post('/register', upload.single('image'), register);
router.post('/login', login);

// Protegidas (usuario autenticado)
router.get('/profile', authenticate, getProfile);
router.put('/profile', authenticate, upload.single('image'), updateUser);
router.get('/favorites', authenticate, getFavoriteGames);
router.post('/favorites', authenticate, updateUser);           // Añadir favorito
router.delete('/favorites/:gameId', authenticate, updateUser); // Eliminar favorito

router.delete('/:id', authenticate, deleteAccount);

// Solo admin
router.get('/', authenticate, isAdmin, getAllUsers);
router.put('/:id/role', authenticate, isAdmin, changeUserRole);

module.exports = router;