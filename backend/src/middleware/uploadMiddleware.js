import multer from 'multer';
import ApiError from '../utils/ApiError.js';

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  const hasAllowedMime = allowedTypes.includes(file.mimetype);
  const hasAllowedExtension = /\.(jpe?g|png|webp|gif)$/i.test(file.originalname || '');
  // SVG is deliberately excluded: it can embed scripts and is not needed for
  // product/customization photos. Both MIME and extension must agree so a
  // renamed HTML/SVG file cannot slip through.
  const isAllowed = hasAllowedMime && hasAllowedExtension;

  if (isAllowed) {
    cb(null, true);
  } else {
    cb(new ApiError(400, 'Only JPEG, PNG, WebP or GIF images are allowed'), false);
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});
