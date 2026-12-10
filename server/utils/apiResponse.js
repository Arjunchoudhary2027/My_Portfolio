// Every successful response uses { success: true, message?, data, meta? }
export const ok = (res, data, message, meta, status = 200) =>
  res.status(status).json({ success: true, ...(message && { message }), data, ...(meta && { meta }) });

export const created = (res, data, message = 'Created') => ok(res, data, message, undefined, 201);
