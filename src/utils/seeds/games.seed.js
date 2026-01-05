require('dotenv').config();
const mongoose = require('mongoose');
const Game = require('../../api/models/game.model');

// Array de juegos con TODOS los campos del modelo
const gamesData = [
    {
        title: "The Legend of Zelda: Breath of the Wild",
        genre: "Aventura",
        platform: "Nintendo Switch",
        developer: "Nintendo",
        releaseYear: 2017,
        price: 59.99,
        rating: 9.7,
        description: "Una aventura épica de mundo abierto donde exploras Hyrule y luchas contra Calamity Ganon.",
        available: true,
        image: ""
    },
    {
        title: "God of War",
        genre: "Acción",
        platform: "PlayStation 5",
        developer: "Santa Monica Studio",
        releaseYear: 2018,
        price: 49.99,
        rating: 9.5,
        description: "Kratos y Atreus se embarcan en un viaje épico por los reinos nórdicos.",
        available: true,
        image: ""
    },
    {
        title: "Elden Ring",
        genre: "RPG",
        platform: "Multi-plataforma",
        developer: "FromSoftware",
        releaseYear: 2022,
        price: 59.99,
        rating: 9.3,
        description: "Un RPG de acción oscuro en un vasto mundo creado por Hidetaka Miyazaki y George R.R. Martin.",
        available: true,
        image: ""
    },
    {
        title: "Red Dead Redemption 2",
        genre: "Acción",
        platform: "Multi-plataforma",
        developer: "Rockstar Games",
        releaseYear: 2018,
        price: 39.99,
        rating: 9.7,
        description: "Vive la épica historia de Arthur Morgan en el ocaso del Salvaje Oeste americano.",
        available: true,
        image: ""
    },
    {
        title: "Minecraft",
        genre: "Sandbox",
        platform: "Multi-plataforma",
        developer: "Mojang Studios",
        releaseYear: 2011,
        price: 26.99,
        rating: 9.0,
        description: "Construye, explora y sobrevive en un mundo de bloques infinito.",
        available: true,
        image: ""
    },
    {
        title: "Fortnite",
        genre: "Battle Royale",
        platform: "Multi-plataforma",
        developer: "Epic Games",
        releaseYear: 2017,
        price: 0,
        rating: 8.2,
        description: "Battle Royale gratuito con construcción y temporadas de contenido constante.",
        available: true,
        image: ""
    },
    {
        title: "The Witcher 3: Wild Hunt",
        genre: "RPG",
        platform: "Multi-plataforma",
        developer: "CD Projekt Red",
        releaseYear: 2015,
        price: 39.99,
        rating: 9.8,
        description: "Geralt de Rivia busca a su hija adoptiva en un mundo de fantasía oscura lleno de monstruos.",
        available: true,
        image: ""
    },
    {
        title: "Super Mario Odyssey",
        genre: "Plataformas",
        platform: "Nintendo Switch",
        developer: "Nintendo",
        releaseYear: 2017,
        price: 59.99,
        rating: 9.6,
        description: "Mario viaja por reinos únicos para rescatar a la Princesa Peach de Bowser.",
        available: true,
        image: ""
    },
    {
        title: "Halo Infinite",
        genre: "Shooter",
        platform: "Xbox Series X/S",
        developer: "343 Industries",
        releaseYear: 2021,
        price: 0,
        rating: 8.3,
        description: "El Jefe Maestro regresa en una nueva aventura épica con multijugador gratuito.",
        available: true,
        image: ""
    },
    {
        title: "FIFA 24",
        genre: "Deportes",
        platform: "Multi-plataforma",
        developer: "EA Sports",
        releaseYear: 2023,
        price: 69.99,
        rating: 7.5,
        description: "La última entrega de la franquicia de fútbol más popular del mundo.",
        available: true,
        image: ""
    },
    {
        title: "Dark Souls III",
        genre: "RPG",
        platform: "Multi-plataforma",
        developer: "FromSoftware",
        releaseYear: 2016,
        price: 39.99,
        rating: 9.2,
        description: "Un desafiante RPG de acción oscuro donde cada muerte es una lección.",
        available: true,
        image: ""
    },
    {
        title: "Animal Crossing: New Horizons",
        genre: "Simulación",
        platform: "Nintendo Switch",
        developer: "Nintendo",
        releaseYear: 2020,
        price: 59.99,
        rating: 9.0,
        description: "Crea tu paraíso isleño perfecto y convive con adorables vecinos animales.",
        available: true,
        image: ""
    },
    {
        title: "Resident Evil Village",
        genre: "Terror",
        platform: "Multi-plataforma",
        developer: "Capcom",
        releaseYear: 2021,
        price: 39.99,
        rating: 8.8,
        description: "Ethan Winters busca a su hija en un terrorífico pueblo lleno de criaturas.",
        available: true,
        image: ""
    },
    {
        title: "Hollow Knight",
        genre: "Indie",
        platform: "Multi-plataforma",
        developer: "Team Cherry",
        releaseYear: 2017,
        price: 14.99,
        rating: 9.3,
        description: "Explora un vasto reino subterráneo lleno de secretos y criaturas extrañas.",
        available: true,
        image: ""
    },
    {
        title: "Gran Turismo 7",
        genre: "Carreras",
        platform: "PlayStation 5",
        developer: "Polyphony Digital",
        releaseYear: 2022,
        price: 69.99,
        rating: 8.7,
        description: "El simulador de conducción más realista con cientos de autos y circuitos.",
        available: true,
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
            console.log(` - ${game.title} (${game.genre}) - Rating: ${game.rating}/10`);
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