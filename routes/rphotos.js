const express = require('express');
const Photo = require('../models/Photo');
const { verifyToken, isAdmin } = require('../middleware/auth');
const { upload, uploadToCloudinary, deleteFromCloudinary } = require('../util/cloudinary');

const router = express.Router();

// GET /api/photos - Return gallery photos
router.get('/', verifyToken, async (req, res) => {
    try {
        // Populate allows us to get the username of the owner, not just their ID
        const photos = await Photo.find().populate('owner', 'username email');
        res.status(200).json(photos);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

// GET /api/photos/all - Return all photos (Admin only)
router.get('/all', verifyToken, isAdmin, async (req, res) => {
    try {
        const photos = await Photo.find().populate('owner', 'username email');
        res.status(200).json(photos);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

// POST /api/photos - Upload a new photo
// upload.single('image') tells Multer to look for a file attached to the field named "image"
router.post('/', verifyToken, upload.single('image'), async (req, res) => {
    try {
        const { title, description } = req.body;

        if (!req.file) {
            return res.status(400).json({ message: "An image file is required." });
        }

        // Upload the file buffer to Cloudinary
        const cloudResult = await uploadToCloudinary(req.file.buffer);

        // Save metadata to MongoDB
        const newPhoto = new Photo({
            title,
            description,
            imageUrl: cloudResult.secure_url,
            cloudinaryPublicId: cloudResult.public_id,
            owner: req.user.id // Taken from the verified JWT
        });

        await newPhoto.save();
        res.status(201).json(newPhoto);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

// PUT /api/photos/:photoId - Update photo (Title, Description, or replace Image)
router.put('/:photoId', verifyToken, upload.single('image'), async (req, res) => {
    try {
        const photo = await Photo.findById(req.params.photoId);
        if (!photo) return res.status(404).json({ message: "Photo not found." });

        // Authorization Check: Only owner or admin can update
        if (photo.owner.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ message: "Unauthorized to update this photo." });
        }

        const { title, description } = req.body;
        if (title) photo.title = title;
        if (description) photo.description = description;

        // If a new image was uploaded in the request
        if (req.file) {
            // Upload new image to Cloudinary
            const cloudResult = await uploadToCloudinary(req.file.buffer);
            
            // Delete the old image from Cloudinary to save space
            await deleteFromCloudinary(photo.cloudinaryPublicId);

            // Update database record with new Cloudinary info
            photo.imageUrl = cloudResult.secure_url;
            photo.cloudinaryPublicId = cloudResult.public_id;
        }

        await photo.save();
        res.status(200).json(photo);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

// DELETE /api/photos/:photoId - Delete photo and Cloudinary asset
router.delete('/:photoId', verifyToken, async (req, res) => {
    try {
        const photo = await Photo.findById(req.params.photoId);
        if (!photo) return res.status(404).json({ message: "Photo not found." });

        // Only owner or admin can delete
        if (photo.owner.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ message: "Unauthorized to delete this photo." });
        }

        // Delete from Cloudinary first
        await deleteFromCloudinary(photo.cloudinaryPublicId);

        // Delete from MongoDB
        await photo.deleteOne();
        
        res.status(200).json({ message: "Photo deleted successfully." });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

module.exports = router;