import { Contact, Subscriber } from '../models/index.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import { ok, created } from '../utils/apiResponse.js';
import { sendContactNotification, sendNewsletter } from '../services/mailService.js';

// ---- Public contact form ----
export const submitContact = asyncHandler(async (req, res) => {
  const { name, email, message, website, startedAt } = req.body;

  // Spam protection: honeypot field + minimum fill time. Bots get a normal-looking success.
  const tooFast = startedAt && Date.now() - Number(startedAt) < 3000;
  if (website || tooFast) return ok(res, null, 'Message sent');

  const contact = await Contact.create({ name, email, message, ip: req.ip, userAgent: req.get('user-agent') });
  try {
    contact.emailSent = await sendContactNotification(contact);
    await contact.save();
  } catch (err) {
    console.error('Contact email failed:', err.message);
  }
  created(res, null, 'Message sent. Thank you for reaching out!');
});

// ---- Admin: messages ----
export const listContacts = asyncHandler(async (req, res) => {
  const filter = req.query.unread === 'true' ? { read: false } : {};
  const items = await Contact.find(filter).sort({ createdAt: -1 }).limit(300).lean();
  ok(res, items, undefined, { unread: await Contact.countDocuments({ read: false }) });
});

export const updateContact = asyncHandler(async (req, res) => {
  const doc = await Contact.findByIdAndUpdate(req.params.id, { read: Boolean(req.body.read) }, { new: true });
  if (!doc) throw new ApiError(404, 'Message not found');
  ok(res, doc);
});

export const deleteContact = asyncHandler(async (req, res) => {
  const doc = await Contact.findByIdAndDelete(req.params.id);
  if (!doc) throw new ApiError(404, 'Message not found');
  ok(res, { id: req.params.id }, 'Message deleted');
});

// ---- Subscribers / newsletter ----
export const subscribe = asyncHandler(async (req, res) => {
  const existing = await Subscriber.findOne({ email: req.body.email });
  if (existing) {
    if (!existing.active) { existing.active = true; await existing.save(); }
    return ok(res, null, 'You are subscribed');
  }
  await Subscriber.create({ email: req.body.email });
  created(res, null, 'You are subscribed');
});

export const unsubscribe = asyncHandler(async (req, res) => {
  const sub = await Subscriber.findOne({ token: req.params.token }).select('+token');
  if (sub) { sub.active = false; await sub.save(); }
  res.type('html').send('<p style="font-family:sans-serif;padding:2rem">You have been unsubscribed.</p>');
});

export const listSubscribers = asyncHandler(async (req, res) => {
  ok(res, await Subscriber.find().sort({ createdAt: -1 }).lean());
});

export const deleteSubscriber = asyncHandler(async (req, res) => {
  const doc = await Subscriber.findByIdAndDelete(req.params.id);
  if (!doc) throw new ApiError(404, 'Subscriber not found');
  ok(res, { id: req.params.id }, 'Subscriber removed');
});

export const exportSubscribers = asyncHandler(async (req, res) => {
  const subs = await Subscriber.find({ active: true }).sort({ createdAt: 1 }).lean();
  res.type('text/csv').attachment('subscribers.csv').send(`email,subscribed_at\n${subs.map((s) => `${s.email},${s.createdAt.toISOString()}`).join('\n')}`);
});

export const sendNewsletterToAll = asyncHandler(async (req, res) => {
  const subscribers = await Subscriber.find({ active: true }).select('+token').lean();
  if (!subscribers.length) throw new ApiError(400, 'There are no active subscribers yet');
  const sent = await sendNewsletter({ subject: req.body.subject, body: req.body.body, subscribers }).catch((e) => {
    throw new ApiError(502, `Could not send newsletter: ${e.message}`);
  });
  ok(res, { sent }, `Newsletter sent to ${sent} subscriber${sent === 1 ? '' : 's'}`);
});
