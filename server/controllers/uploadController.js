import asyncHandler from '../utils/asyncHandler.js';
import { created } from '../utils/apiResponse.js';
import { saveFile } from '../services/uploadService.js';

export const upload = asyncHandler(async (req, res) => {
  const kind = req.query.type === 'resume' ? 'resume' : 'image';
  const baseUrl = `${req.protocol}://${req.get('host')}`;
  const file = await saveFile(req.file, { kind, baseUrl });
  created(res, file, 'File uploaded');
});
