const User = require('../models/user.model');
const Game = require('../models/game.model');
const { generateToken } = require('../../utils/jwt');
const {deleteFile} = require('../../utils/deleteFile');

// Registro
const register = async (req, res) => {
  try {
    const { username, email, password } = req.body;
    
    // Verificar si existe
    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      return res.status(400).json({ message: 'Usuario o email ya existe' });
    }

    // Crear usuario (SIEMPRE con role: user)
    const userData = {
      username,
      email,
      password,
      role: 'user'
    };

    // Si hay imagen, añadirla
    if (req.file) {
      userData.image = req.file.path;
    }

    const user = new User(userData);
    await user.save();

    const token = generateToken(user._id, user.role);

    res.status(201).json({
      message: 'Usuario registrado',
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        image: user.image
      },
      token
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al registrar', error: error.message });
  }
};

// Login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Credenciales inválidas' });
    }

    const isValid = await user.comparePassword(password);
    if (!isValid) {
      return res.status(401).json({ message: 'Credenciales inválidas' });
    }

    const token = generateToken(user._id, user.role);

    res.json({
      message: 'Login exitoso',
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role
      },
      token
    });
  } catch (error) {
    res.status(500).json({ message: 'Error en login', error: error.message });
  }
};

// Ver perfil
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select('-password')
      .populate('favoriteGames');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Error', error: error.message });
  }
};

// Actualizar juegos favoritos (añadir o eliminar)
const updateFavoriteGames = async (req, res) => {
  try {
    const gameId = req.params.gameId || req.body.gameId;
  
    const isRemove = req.method === 'DELETE';
    const operation = isRemove ? '$pull' : '$addToSet';

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { [operation]: { favoriteGames: gameId } }, 
      { new: true } 
    )
    .select('-password')
    .populate('favoriteGames', 'title genre platform rating');

    if (!updatedUser) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    res.json({
      message: isRemove ? 'Juego eliminado' : 'Juego añadido',
      favoriteGames: updatedUser.favoriteGames
    });
  } catch (error) {
    res.status(500).json({ 
      message: 'Error al actualizar favoritos', 
      error: error.message 
    });
  }
};

// Ver mis juegos favoritos
const getFavoriteGames = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select('favoriteGames')
      .populate('favoriteGames');

    res.json({
      count: user.favoriteGames.length,
      favoriteGames: user.favoriteGames
    });
  } catch (error) {
    res.status(500).json({ message: 'Error', error: error.message });
  }
};

// NUEVA función: Actualizar perfil (incluyendo imagen)
const updateProfile = async (req, res) => {
  try {
    const { username, email } = req.body;
    const updates = {};

    if (username) updates.username = username;
    if (email) updates.email = email;

    // Si hay nueva imagen
    if (req.file) {
      // Eliminar imagen anterior si existe
      if (req.user.image) {
        await deleteFile(req.user.image);
      }
      updates.image = req.file.path;
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updates,
      { new: true, runValidators: true }
    ).select('-password');

    res.json({
      message: 'Perfil actualizado exitosamente',
      user
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al actualizar perfil', error: error.message });
  }
};


// Ver todos los usuarios (solo admin)
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select('-password')
      .populate('favoriteGames', 'title genre');

    res.json({
      count: users.length,
      users
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener usuarios', error: error.message });
  }
};

// Cambiar rol de usuario (solo admin)
const changeUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Rol inválido' });
    }

    // Un usuario no puede cambiar su propio rol
    if (req.user._id.toString() === id) {
      return res.status(403).json({ message: 'No puedes cambiar tu propio rol' });
    }

    const user = await User.findByIdAndUpdate(
      id,
      { role },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    res.json({
      message: `Rol cambiado a ${role}`,
      user
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al cambiar rol', error: error.message });
  }
};

// ACTUALIZAR la función deleteAccount para eliminar la imagen
const deleteAccount = async (req, res) => {
  try {
    const { id } = req.params;

    // Un usuario normal solo puede eliminar su propia cuenta
    if (req.user.role !== 'admin' && req.user._id.toString() !== id) {
      return res.status(403).json({ message: 'No tienes permiso para eliminar esta cuenta' });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    // Eliminar imagen de Cloudinary si existe
    if (user.image) {
      await deleteFile(user.image);
    }

    await User.findByIdAndDelete(id);

    res.json({ message: 'Cuenta eliminada exitosamente' });
  } catch (error) {
    res.status(500).json({ message: 'Error al eliminar cuenta', error: error.message });
  }
};

module.exports = { 
  register, 
  login, 
  getProfile,
  updateProfile,
  updateFavoriteGames,
  getFavoriteGames,
  getAllUsers,
  changeUserRole,
  deleteAccount
};