const Image = require("../models/image");
const { uploadToCloudinary } = require("../helpers/cloudinaryHelper");

const uploadImageController = async (req, res) => {
  try {
    // check if the file is missing in request object
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "File is required. Please upload an image.",
      });
    }

    // upload image to cloudinary
    // cloudinary returns metadata which is then destructured and used to create a mongoose model
    const image = await uploadToCloudinary(req.file.path);
    const { url, publicId } = image;

    // store the image url and public id along with the uploader's user id in the database
    const newlyUploadedImage = new Image({
      url,
      publicId,
      uploadedBy: req.userInfo.userId,
    });

    await newlyUploadedImage.save();

    res.status(201).json({
      success: true,
      message: "Image uploaded successfully",
      image: newlyUploadedImage,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({
      success: false,
      message: "Error occurred. Please try again.",
    });
  }
};

async function fetchImagesController(req, res) {
  try {
    // image sorting and pagination
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 5;
    const skip = (page - 1) * limit;

    const sortBy = req.query.sortBy || "createdAt";
    const sortOrder = req.query.sortOrder === "asc" ? 1 : -1;
    const totalImages = await Image.countDocuments();
    const totalPages = Math.ceil(totalImages / limit);

    const sortObj = {};
    sortObj[sortBy] = sortOrder;

    const images = await Image.find().sort(sortBy).skip(skip).limit(limit);

    if (images) {
      res.status(200).json({
        success: true,
        currentPage: page,
        totalPages: totalPages,
        totalImages: totalImages,
        data: images,
      });
    }
  } catch (err) {
    console.log(err);
    res.status(500).json({
      success: false,
      message: "Error occurred. Please try again",
    });
  }
}

async function deleteImageController(req, res) {
  try {
    // get current image that is to be deleted from req.params
    const getCurrentIdofImageToBeDeleted = req.params.id;
    // get user's id that uploaded the image
    const userId = req.userInfo.userId;

    // find the image in the db
    const image = await Image.findById(getCurrentIdofImageToBeDeleted);
    if (!image) {
      return res.status(400).json({
        success: false,
        message: "Image not found",
      });
    }

    // check if image is uploaded by the current user who's trying to delete it
    if (image.uploadedBy.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message:
          "You are not authorized to do that becaue you haven't uploaded it",
      });
    }

    // delete the image from cloudinary storage first
    await cloudinary.uploader.destroy(image.publicId);

    // delete the image from mongoDB database
    await image.findByIdAndDelete(getCurrentIdofImageToBeDeleted);

    res.status(200).json({
      success: true,
      message: "Image deleted successfully",
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({
      success: false,
      message: "Some error occured. Please try again",
    });
  }
}

module.exports = {
  uploadImageController,
  fetchImagesController,
  deleteImageController,
};
