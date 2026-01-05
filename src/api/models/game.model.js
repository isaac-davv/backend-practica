const mongoose = require('mongoose');

const gameSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'El título del juego es obligatorio'],
      trim: true
    },
    genre: {
      type: String,
      required: [true, 'El género es obligatorio'],
      enum: [
        'Acción',
        'Aventura',
        'RPG',
        'Deportes',
        'Carreras',
        'Estrategia',
        'Shooter',
        'Plataformas',
        'Terror',
        'Puzzle',
        'Multijugador',
        'Simulación',
        'Indie',
        'Battle Royale',
        'Sandbox'
      ]
    },
    platform: {
      type: String,
      required: [true, 'La plataforma es obligatoria'],
      enum: [
        'PC',
        'PlayStation 5',
        'PlayStation 4',
        'Xbox Series X/S',
        'Xbox One',
        'Nintendo Switch',
        'Mobile',
        'Multi-plataforma'
      ]
    },
    developer: {
      type: String,
      required: [true, 'El desarrollador es obligatorio'],
      trim: true
    },
    releaseYear: {
      type: Number,
      min: [1970, 'El año debe ser mayor a 1970'],
      max: [new Date().getFullYear() + 1, 'El año no puede ser muy futuro']
    },
    price: {
      type: Number,
      min: [0, 'El precio no puede ser negativo'],
      default: 0
    },
     image: {
      type: String,
      default: ''
    }
  },
  { 
    timestamps: true 
  }
);

module.exports = mongoose.model('Game', gameSchema);