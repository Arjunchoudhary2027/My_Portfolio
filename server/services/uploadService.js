import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import cloudinary, { cloudinaryEnabled } from '../config/cloudinary.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const LOCAL_DIR = path.join(__dirname, '..', 'uploads');

const extFor = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'application/pdf': 'pdf' };

export async function saveFile(file, { kind, baseUrl }) {
  if (cloudinaryEnabled) {
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: `portfolio/${kind}`,
          resource_type: kind === 'resume' ? 'raw' : 'image',
          ...(kind === 'image' && { transformation: [{ width: 2000, crop: 'limit', quality: 'auto', fetch_format: 'auto' }] }),
          ...(kind === 'resume' && { format: 'pdf' }),
        },
        (err, res) => (err ? reject(err) : resolve(res))
      );
      stream.end(file.buffer);
    });
    return { url: result.secure_url, publicId: result.public_id, name: file.originalname };
  }

  // Development fallback: local disk (not persistent on Render's free tier)
  await fs.mkdir(LOCAL_DIR, { recursive: true });
  const name = `${crypto.randomBytes(12).toString('hex')}.${extFor[file.mimetype]}`;
  await fs.writeFile(path.join(LOCAL_DIR, name), file.buffer);
  return { url: `${baseUrl}/uploads/${name}`, publicId: `local:${name}`, name: file.originalname };
}

export async function removeFile(publicId) {
  if (!publicId) return;
  try {
    if (publicId.startsWith('local:')) {
      await fs.unlink(path.join(LOCAL_DIR, path.basename(publicId.slice(6))));
    } else if (cloudinaryEnabled) {
      const resource_type = publicId.includes('/resume/') ? 'raw' : 'image';
      await cloudinary.uploader.destroy(publicId, { resource_type });
    }
  } catch (err) {
    console.warn('Could not delete file', publicId, err.message);
  }
}
