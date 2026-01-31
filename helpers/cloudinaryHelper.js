const cloudinary = require("../config/cloudinary");

async function uploadToCloudinary(filePath) {
  try {
    // upload the file to cloudinary and save it in a variable
    const result = await cloudinary.uploader.upload(filePath);

    return {
      url: result.secure_url,
      publicId: result.public_id,
    };
  } catch (error) {
    console.error("Error while uploading to cloudinary", error);
  }
}

module.exports = {
  uploadToCloudinary,
};
