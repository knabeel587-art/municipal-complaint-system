import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer disk storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `complaint-${uniqueSuffix}${ext}`);
  },
});

// Allowed file extensions and MIME types
const ALLOWED_IMAGE_EXTS = ['.jpg', '.jpeg', '.png', '.webp'];
const ALLOWED_IMAGE_MIMES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

const ALLOWED_VIDEO_EXTS = ['.mp4', '.webm', '.mov'];
const ALLOWED_VIDEO_MIMES = ['video/mp4', 'video/webm', 'video/quicktime'];

const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB
const MAX_VIDEO_SIZE = 20 * 1024 * 1024; // 20 MB

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  const mime = file.mimetype.toLowerCase();

  const isImage = ALLOWED_IMAGE_EXTS.includes(ext) && ALLOWED_IMAGE_MIMES.includes(mime);
  const isVideo = ALLOWED_VIDEO_EXTS.includes(ext) && ALLOWED_VIDEO_MIMES.includes(mime);

  if (isImage || isVideo) {
    // Attach mediaCategory tag to file object for downstream size validation
    file.mediaCategory = isVideo ? 'video' : 'image';
    cb(null, true);
  } else {
    const error = new Error(
      'Invalid file format. Please upload an image (JPG, JPEG, PNG, WEBP) or video (MP4, WEBM, MOV).'
    );
    error.statusCode = 400;
    cb(error, false);
  }
};

// 20 MB max file size limit for Multer parser
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_VIDEO_SIZE, // 20 MB max
  },
});

// Custom upload middleware supporting either field name 'media' or 'image'
export const uploadComplaintMedia = (req, res, next) => {
  // Use any() or fields() so we accept 'image' or 'media' transparently
  const uploadSingle = upload.fields([
    { name: 'image', maxCount: 1 },
    { name: 'media', maxCount: 1 },
  ]);

  uploadSingle(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
          success: false,
          message: 'File size exceeds allowed limit (Max 5 MB for images, 20 MB for videos).',
        });
      }
      return res.status(400).json({
        success: false,
        message: `Upload error: ${err.message}`,
      });
    } else if (err) {
      return res.status(err.statusCode || 400).json({
        success: false,
        message: err.message || 'Error processing uploaded media.',
      });
    }

    // Extract file from either 'media' or 'image' field
    const file = req.files?.media?.[0] || req.files?.image?.[0];
    if (file) {
      req.file = file;

      // Enforce 5 MB limit strictly for images
      if (file.mediaCategory === 'image' && file.size > MAX_IMAGE_SIZE) {
        // Clean up uploaded file
        try {
          fs.unlinkSync(file.path);
        } catch (e) {}
        return res.status(400).json({
          success: false,
          message: 'Image size exceeds 5 MB limit. Please select a smaller photo.',
        });
      }
    }

    next();
  });
};

// Alias for backwards compatibility
export const uploadComplaintImage = uploadComplaintMedia;

export default upload;
