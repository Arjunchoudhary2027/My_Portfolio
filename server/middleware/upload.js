import multer from 'multer';
import ApiError from '../utils/ApiError.js';

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_MB = { image: 5, resume: 8 };

// Files are kept in memory, verified by magic bytes, then handed to the upload service
export const uploadSingle = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    const kind = req.query.type === 'resume' ? 'resume' : 'image';
    const allowed = kind === 'resume' ? ['application/pdf'] : IMAGE_TYPES;
    if (!allowed.includes(file.mimetype)) {
      return cb(new ApiError(400, kind === 'resume' ? 'Resume must be a PDF file' : 'Only JPG, PNG, WebP or GIF images are allowed'));
    }
    cb(null, true);
  },
}).single('file');

const signatures = {
  'image/jpeg': (b) => b[0] === 0xff && b[1] === 0xd8,
  'image/png': (b) => b.slice(0, 4).toString('hex') === '89504e47',
  'image/gif': (b) => b.slice(0, 3).toString() === 'GIF',
  'image/webp': (b) => b.slice(0, 4).toString() === 'RIFF' && b.slice(8, 12).toString() === 'WEBP',
  'application/pdf': (b) => b.slice(0, 5).toString() === '%PDF-',
};

export const verifyUpload = (req, res, next) => {
  const file = req.file;
  if (!file) return next(new ApiError(400, 'No file was uploaded'));
  const kind = req.query.type === 'resume' ? 'resume' : 'image';
  if (file.size > MAX_MB[kind] * 1024 * 1024) return next(new ApiError(400, `File must be under ${MAX_MB[kind]} MB`));
  if (!signatures[file.mimetype]?.(file.buffer)) return next(new ApiError(400, 'File content does not match its type'));
  next();
};
