import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { ok, created } from '../utils/apiResponse.js';
import { escapeRegex } from '../utils/helpers.js';
import { removeFile } from '../services/uploadService.js';

const PROTECTED = ['_id', '__v', 'createdAt', 'updatedAt'];
const clean = (body = {}) => Object.fromEntries(Object.entries(body).filter(([k]) => !PROTECTED.includes(k)));

const publicIdsOf = (doc, assetFields) =>
  assetFields.flatMap((f) => {
    const v = doc.get(f);
    return Array.isArray(v) ? v.map((a) => a?.publicId) : [v?.publicId];
  }).filter(Boolean);

/**
 * Generic CRUD controller used by every admin-managed collection.
 * Updates go through doc.save() so validators and pre-save hooks (slugs, reading time) always run.
 */
export function makeCrud({ Model, searchFields = [], sort = { order: 1, createdAt: -1 }, filterFields = [], assetFields = [], label = 'Item' }) {
  const list = asyncHandler(async (req, res) => {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(200, Math.max(1, Number(req.query.limit) || 100));
    const filter = {};
    for (const f of filterFields) if (req.query[f] !== undefined && req.query[f] !== '') filter[f] = String(req.query[f]);
    if (req.query.q && searchFields.length) {
      const rx = new RegExp(escapeRegex(String(req.query.q).slice(0, 60)), 'i');
      filter.$or = searchFields.map((f) => ({ [f]: rx }));
    }
    const [items, total] = await Promise.all([
      Model.find(filter).sort(sort).skip((page - 1) * limit).limit(limit).lean(),
      Model.countDocuments(filter),
    ]);
    ok(res, items, undefined, { total, page, limit, pages: Math.ceil(total / limit) });
  });

  const get = asyncHandler(async (req, res) => {
    const doc = await Model.findById(req.params.id).lean();
    if (!doc) throw new ApiError(404, `${label} not found`);
    ok(res, doc);
  });

  const create = asyncHandler(async (req, res) => {
    const doc = await Model.create(clean(req.body));
    created(res, doc, `${label} created`);
  });

  const update = asyncHandler(async (req, res) => {
    const doc = await Model.findById(req.params.id);
    if (!doc) throw new ApiError(404, `${label} not found`);
    const before = publicIdsOf(doc, assetFields);
    doc.set(clean(req.body));
    await doc.save();
    const after = new Set(publicIdsOf(doc, assetFields));
    await Promise.all(before.filter((id) => !after.has(id)).map(removeFile));
    ok(res, doc, `${label} updated`);
  });

  const remove = asyncHandler(async (req, res) => {
    const doc = await Model.findById(req.params.id);
    if (!doc) throw new ApiError(404, `${label} not found`);
    await Promise.all(publicIdsOf(doc, assetFields).map(removeFile));
    await doc.deleteOne();
    ok(res, { id: req.params.id }, `${label} deleted`);
  });

  return { list, get, create, update, remove };
}

/** Singleton documents (Profile, SiteSettings): one document, created on first read. */
export function makeSingleton({ Model, assetFields = [], label = 'Settings' }) {
  const getDoc = async () => (await Model.findOne()) || Model.create({});

  const get = asyncHandler(async (req, res) => ok(res, await getDoc()));

  const update = asyncHandler(async (req, res) => {
    const doc = await getDoc();
    const before = publicIdsOf(doc, assetFields);
    doc.set(clean(req.body));
    await doc.save();
    const after = new Set(publicIdsOf(doc, assetFields));
    await Promise.all(before.filter((id) => !after.has(id)).map(removeFile));
    ok(res, doc, `${label} saved`);
  });

  return { get, update, getDoc };
}
