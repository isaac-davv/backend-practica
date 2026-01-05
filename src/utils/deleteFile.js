const cloudinary = require('cloudinary').v2;

const deleteFile = async (imageUrl) => {
  try {
    if (!imageUrl || imageUrl === '') return;

    const parts = imageUrl.split('/');
    const fileNameWithExtension = parts[parts.length - 1];
    const folder = parts[parts.length - 2];
    const fileName = fileNameWithExtension.split('.')[0];
    const public_id = `${folder}/${fileName}`;

    const result = await cloudinary.uploader.destroy(public_id);
    
    if (result.result === 'ok' || result.result === 'not found') {
      console.log('✅ Imagen eliminada:', public_id);
    }
  } catch (error) {
    console.error('❌ Error eliminando imagen:', error.message);
  }
};

module.exports = { deleteFile };