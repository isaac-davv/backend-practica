const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, 'El nombre de usuario es obligatorio'],
      unique: true,
      trim: true,
      minlength: [3, 'El username debe tener al menos 3 caracteres']
    },
    email: {
      type: String,
      required: [true, 'El email es obligatorio'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Email inválido']
    },
    password: {
      type: String,
      required: [true, 'La contraseña es obligatoria'],
      minlength: [6, 'La contraseña debe tener al menos 6 caracteres']
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user'
    },
    image: {
      type: String,
      default: ''
    },
    favoriteGames: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Game'
    }]
  },
  { 
    timestamps: true 
  }
);

// Hashear contraseña antes de guardar
userSchema.pre('save', async function() {
  // Solo hashear si la contraseña fue modificada
  if (!this.isModified('password')) {
    return;
  }
  
  // Hashear la contraseña
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Método para comparar contraseñas
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Método para añadir juegos favoritos SIN DUPLICADOS
userSchema.methods.updateFavoriteGames = function(gameId) {
  if (!this.favoriteGames.includes(gameId)) {
    this.favoriteGames.push(gameId);
  }
  return this.save();
};

// Método para eliminar un juego de favoritos
userSchema.methods.updateFavoriteGames = function(gameId) {
  this.favoriteGames = this.favoriteGames.filter(
    id => id.toString() !== gameId.toString()
  );
  return this.save();
};

module.exports = mongoose.model('User', userSchema);