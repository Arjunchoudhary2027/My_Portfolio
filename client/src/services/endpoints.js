import api, { unwrap } from './api';

export const publicApi = {
  portfolio: () => unwrap(api.get('/public/portfolio')),
  github: () => unwrap(api.get('/public/github')),
  search: (q) => unwrap(api.get('/search', { params: { q } })),
  projects: (params) => unwrap(api.get('/projects', { params })),
  project: (slug) => unwrap(api.get(`/projects/${slug}`)),
  posts: (params) => unwrap(api.get('/blog', { params })),
  post: (slug) => unwrap(api.get(`/blog/${slug}`)),
  contact: (body) => unwrap(api.post('/contact', body)),
  subscribe: (email) => unwrap(api.post('/subscribers', { email })),
  track: (body) => api.post('/analytics/track', body).catch(() => {}),
};

export const authApi = {
  login: (body) => unwrap(api.post('/auth/login', body)),
  logout: () => unwrap(api.post('/auth/logout')),
  me: () => unwrap(api.get('/auth/me')),
  password: (body) => unwrap(api.put('/auth/password', body)),
};

export const adminApi = {
  list: (resource, params) => unwrap(api.get(`/admin/${resource}`, { params })),
  create: (resource, body) => unwrap(api.post(`/admin/${resource}`, body)),
  update: (resource, id, body) => unwrap(api.put(`/admin/${resource}/${id}`, body)),
  remove: (resource, id) => unwrap(api.delete(`/admin/${resource}/${id}`)),
  singleton: (resource) => unwrap(api.get(`/admin/${resource}`)),
  saveSingleton: (resource, body) => unwrap(api.put(`/admin/${resource}`, body)),
  dashboard: () => unwrap(api.get('/admin/dashboard')),
  analytics: (days) => unwrap(api.get('/admin/analytics', { params: { days } })),
  contacts: () => unwrap(api.get('/admin/contacts')),
  markContact: (id, read) => unwrap(api.patch(`/admin/contacts/${id}`, { read })),
  deleteContact: (id) => unwrap(api.delete(`/admin/contacts/${id}`)),
  subscribers: () => unwrap(api.get('/admin/subscribers')),
  deleteSubscriber: (id) => unwrap(api.delete(`/admin/subscribers/${id}`)),
  newsletter: (body) => unwrap(api.post('/admin/subscribers/newsletter', body)),
  exportSubscribers: () => api.get('/admin/subscribers/export', { responseType: 'blob' }),
  upload: (file, type = 'image') => {
    const form = new FormData();
    form.append('file', file);
    return unwrap(api.post('/admin/upload', form, { params: { type }, timeout: 60000 }));
  },
};
