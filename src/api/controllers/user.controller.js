const User = require('../models/user.model');
const Game = require('../models/game.model');
const { generateToken } = require('../../utils/jwt');
const {deleteFile} = require('../../utils/deleteFile');

// Registro
const register = async (req, res) => {
  try {
    const { username, email, password } = req.body;
    
    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      return res.status(400).json({ message: 'Usuario o email ya existe' });
    }

    const userData = {
      username,
      email,
      password,
      role: 'user'
    };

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

// Actualizar usuario (perfil y favoritos)
const updateUser = async (req, res) => {
  try {
    const updates = {};
    const { username, email, gameId } = req.body;
    const { gameId: gameIdParam } = req.params;
    
    // Determinar si es añadir o eliminar favorito
    const isRemovingFavorite = req.method === 'DELETE';
    const favoriteGameId = gameIdParam || gameId;

    // Si hay gameId, es una operación de favoritos
    if (favoriteGameId) {
      // Verificar que el juego existe
      const game = await Game.findById(favoriteGameId);
      if (!game) {
        return res.status(404).json({ message: 'Juego no encontrado' });
      }

      // Usar operadores MongoDB para manejar el array
      if (isRemovingFavorite) {
        
        updates.$pull = { favoriteGames: favoriteGameId };
      } else {
        
        updates.$addToSet = { favoriteGames: favoriteGameId };
      }
    }

    // Si hay datos de perfil para actualizar
    if (username) updates.username = username;
    if (email) updates.email = email;

    // Si hay nueva imagen
    if (req.file) {
      if (req.user.image) {
        await deleteFile(req.user.image);
      }
      updates.image = req.file.path;
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updates,
      { new: true, runValidators: true }
    )
    .select('-password')
    .populate('favoriteGames', 'title genre platform rating');

    // Mensaje apropiado según la operación
    let message = 'Usuario actualizado exitosamente';
    if (favoriteGameId) {
      message = isRemovingFavorite 
        ? 'Juego eliminado de favoritos' 
        : 'Juego añadido a favoritos';
    }

    res.json({
      message,
      user,
      favoriteGames: user.favoriteGames
    });
  } catch (error) {
    res.status(500).json({ 
      message: 'Error al actualizar usuario', 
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

// Eliminar cuenta
const deleteAccount = async (req, res) => {
  try {
    const { id } = req.params;

    if (req.user.role !== 'admin' && req.user._id.toString() !== id) {
      return res.status(403).json({ message: 'No tienes permiso para eliminar esta cuenta' });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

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
  updateUser,        // ✅ FUNCIÓN UNIFICADA
  getFavoriteGames,
  getAllUsers,
  changeUserRole,
  deleteAccount
};