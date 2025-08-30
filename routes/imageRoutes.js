import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import ImageController from '../controllers/imageController.js';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();
const imageController = new ImageController();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '..', 'uploads');

    // Ensure upload directory exists
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    // Generate unique filename with timestamp
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const extension = path.extname(file.originalname);
    cb(null, `upload-${uniqueSuffix}${extension}`);
  },
});

// File filter to accept only images
const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new Error(
        `Invalid file type. Only JPEG, PNG, and WebP images are allowed. Received: ${file.mimetype}`
      ),
      false
    );
  }
};

// Configure multer with file size limit (10MB)
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
    files: 1, // Only allow 1 file per request
  },
});

// Error handling middleware for multer
const handleMulterError = (error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    let errorResponse = {
      success: false,
      error: {
        code: 'UPLOAD_ERROR',
        message: 'File upload error occurred.',
        details: error.message,
      },
    };

    if (error.code === 'LIMIT_FILE_SIZE') {
      errorResponse.error = {
        code: 'FILE_TOO_LARGE',
        message: 'File size exceeds the maximum allowed limit of 10MB.',
        details: 'Please upload a smaller image file.',
      };
    } else if (error.code === 'LIMIT_FILE_COUNT') {
      errorResponse.error = {
        code: 'TOO_MANY_FILES',
        message: 'Only one file is allowed per request.',
        details: 'Please upload only one image file.',
      };
    } else if (error.code === 'LIMIT_UNEXPECTED_FILE') {
      errorResponse.error = {
        code: 'UNEXPECTED_FIELD',
        message: 'Unexpected field name for file upload.',
        details: 'Please use the field name "image" for file uploads.',
      };
    }

    return res.status(400).json(errorResponse);
  } else if (error.message.includes('Invalid file type')) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'INVALID_FILE_TYPE',
        message: 'Invalid file type uploaded.',
        details: error.message,
      },
    });
  }

  next(error);
};

// Routes

/**
 * POST /api/images/generate
 * Generate a professional profile picture from uploaded image
 *
 * Body:
 * - image: Image file (multipart/form-data)
 * - style: Style type (optional, defaults to 'professional')
 */
router.post(
  '/generate',
  upload.single('image'),
  handleMulterError,
  imageController.generateProfilePicture.bind(imageController)
);

/**
 * GET /api/images/download/:fileName
 * Download a generated image file
 */
router.get(
  '/download/:fileName',
  imageController.downloadImage.bind(imageController)
);

/**
 * GET /api/images/styles
 * Get available profile picture styles
 */
router.get('/styles', imageController.getAvailableStyles.bind(imageController));

/**
 * GET /api/images/health
 * Health check endpoint for the image service
 */
router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Image service is running',
    data: {
      service: 'ProfiAI Image Generator',
      version: '1.0.0',
      status: 'healthy',
      timestamp: new Date().toISOString(),
    },
  });
});

export default router;
