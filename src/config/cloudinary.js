const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

// Configurar Cloudinary
const connectCloudinary = () => {
    try {
        cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});
        console.log("✅ Cloudinary connected successfully");
    } catch (error) {
        console.log("❌ Error connecting to Cloudinary:", error.message);
    }
}

// Configurar almacenamiento para multer
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'videogames-users', 
    allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
    transformation: [{ width: 500, height: 500, crop: 'limit' }],
    public_id: (req, file) => `user-${Date.now()}`
  }
});

// Crear middleware de multer
const upload = multer({ storage });

module.exports = { connectCloudinary, upload };