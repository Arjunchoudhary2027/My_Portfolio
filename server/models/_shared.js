import { urlValidator } from '../utils/helpers.js';

export const url = { type: String, trim: true, maxlength: 500, validate: urlValidator };

export const asset = {
  _id: false,
  url: { type: String, trim: true, validate: urlValidator },
  publicId: { type: String, trim: true },
  name: { type: String, trim: true },
};

export const strArray = [{ type: String, trim: true, maxlength: 300 }];
