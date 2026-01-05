require('dotenv').config();
const express = require('express');
const connectDB = require('./config/db');
const userRoutes = require('./api/routes/user.routes');
const gameRoutes = require('./api/routes/game.routes');
const { connectCloudinary } = require('./config/cloudinary');

const app = express();
const PORT = process.env.PORT || 3000;

connectDB();

connectCloudinary();

app.use(express.json());

app.use('/api/users', userRoutes);
app.use('/api/games', gameRoutes);

app.get('/', (req, res) => {
  res.json({ 
    message: '🎮 API de Videojuegos funcionando',
    version: '1.0.0',
    endpoints: {
      users: '/api/users',
      games: '/api/games'
    }
  });
});

app.use((req, res) => {
  res.status(404).json({ message: 'Ruta no encontrada' });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    message: 'Error interno del servidor',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

app.listen(PORT, () => {
  console.log(`✅ Servidor en http://localhost:${PORT}`);
});