require('dotenv').config();
const mongoose = require('mongoose');
const Game = require('../../api/models/game.model'); // Asegúrate de que esta ruta sea correcta

// Array de juegos de ejemplo adaptado al Schema
const gamesData = [
    {
        title: "The Legend of Zelda: Breath of the Wild",
        genre: "Aventura",
        platform: "Nintendo Switch",
        developer: "Nintendo",
        releaseYear: 2017,
        price: 59.99,
        image: "" // Se añade el campo image
    },
    {
        title: "God of War",
        genre: "Acción",
        platform: "PlayStation 5",
        developer: "Santa Monica Studio",
        releaseYear: 2018,
        price: 49.99,
        image: ""
    },
    {
        title: "Elden Ring",
        genre: "RPG",
        platform: "Multi-plataforma",
        developer: "FromSoftware",
        releaseYear: 2022,
        price: 59.99,
        image: ""
    },
    {
        title: "Red Dead Redemption 2",
        genre: "Acción",
        platform: "Multi-plataforma",
        developer: "Rockstar Games",
        releaseYear: 2018,
        price: 39.99,
        image: ""
    },
    {
        title: "Minecraft",
        genre: "Sandbox",
        platform: "Multi-plataforma",
        developer: "Mojang Studios",
        releaseYear: 2011,
        price: 26.99,
        image: ""
    },
    {
        title: "Fortnite",
        genre: "Battle Royale",
        platform: "Multi-plataforma",
        developer: "Epic Games",
        releaseYear: 2017,
        price: 0,
        image: ""
    },
    {
        title: "The Witcher 3: Wild Hunt",
        genre: "RPG",
        platform: "Multi-plataforma",
        developer: "CD Projekt Red",
        releaseYear: 2015,
        price: 39.99,
        image: ""
    },
    {
        title: "Super Mario Odyssey",
        genre: "Plataformas",
        platform: "Nintendo Switch",
        developer: "Nintendo",
        releaseYear: 2017,
        price: 59.99,
        image: ""
    },
    {
        title: "Halo Infinite",
        genre: "Shooter",
        platform: "Xbox Series X/S",
        developer: "343 Industries",
        releaseYear: 2021,
        price: 0,
        image: ""
    },
    {
        title: "FIFA 24",
        genre: "Deportes",
        platform: "Multi-plataforma",
        developer: "EA Sports",
        releaseYear: 2023,
        price: 69.99,
        image: ""
    },
    {
        title: "Dark Souls III",
        genre: "RPG",
        platform: "Multi-plataforma",
        developer: "FromSoftware",
        releaseYear: 2016,
        price: 39.99,
        image: ""
    },
    {
        title: "Animal Crossing: New Horizons",
        genre: "Simulación",
        platform: "Nintendo Switch",
        developer: "Nintendo",
        releaseYear: 2020,
        price: 59.99,
        image: ""
    },
    {
        title: "Resident Evil Village",
        genre: "Terror",
        platform: "Multi-plataforma",
        developer: "Capcom",
        releaseYear: 2021,
        price: 39.99,
        image: ""
    },
    {
        title: "Hollow Knight",
        genre: "Indie",
        platform: "Multi-plataforma",
        developer: "Team Cherry",
        releaseYear: 2017,
        price: 14.99,
        image: ""
    },
    {
        title: "Gran Turismo 7",
        genre: "Carreras",
        platform: "PlayStation 5",
        developer: "Polyphony Digital",
        releaseYear: 2022,
        price: 69.99,
        image: ""
    }
];

// Función para conectar a la base de datos
const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ Conectado a MongoDB');
    } catch (error) {
        console.error('❌ Error conectando a MongoDB:', error);
        process.exit(1);
    }
};

// Función principal para ejecutar la semilla
const seedDatabase = async () => {
    try {
        // Conectar a la base de datos
        await connectDB();

        // Limpiar la colección de juegos
        await Game.deleteMany({});
        console.log('🗑️ Colección de juegos limpiada');

        // Insertar los juegos
        const games = await Game.insertMany(gamesData);
        console.log(`✅ ${games.length} juegos insertados correctamente`);

        // Mostrar algunos ejemplos
        console.log('\n📋 Ejemplos de juegos insertados:');
        games.slice(0, 3).forEach(game => {
            console.log(` - ${game.title} (${game.genre}) - ${game.platform}`);
        });

        console.log('\n🎉 Semilla ejecutada exitosamente');

        // Cerrar conexión
        process.exit(0);
    } catch (error) {
        console.error('❌ Error al ejecutar la semilla:', error);
        process.exit(1);
    }
};

seedDatabase();