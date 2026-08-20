const cloudinary = require('cloudinary').v2;
const multer = require('multer');

// Configure Cloudinary with details from the .env file
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

// Configure Multer to store the uploaded file temporarily in the server's memory so that we can send it to Cloudinary
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

// Create a helper function to upload a file buffer to Cloudinary
const uploadToCloudinary = async (fileBuffer) => {
    return new Promise((resolve, reject) => {
        
        // Create an upload stream to Cloudinary
        const uploadStream = cloudinary.uploader.upload_stream(
            { folder: "assignment_gallery" }, // Puts uploads in a specific folder, in this case "assignment_gallery"
            (error, result) => {
                if (error) return reject(error);
                resolve(result); // Returns the secure URL and public ID
            }
        );
        // Send the file buffer to the stream
        uploadStream.end(fileBuffer);
    });
};

// Create a helper function to delete an image from Cloudinary based on the public ID
const deleteFromCloudinary = async (publicId) => {
    try {
        await cloudinary.uploader.destroy(publicId);
    } catch (error) {
        console.error("Error deleting from Cloudinary:", error);
    }
};

// Export the upload middleware and the helper functions for use in other parts of the application
module.exports = { upload, uploadToCloudinary, deleteFromCloudinary };