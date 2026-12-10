// Usage: npm run seed
// Creates the first admin (from ADMIN_* env vars), an empty profile, and the skill and
// service names from your spec. Skill levels start at a neutral 50: edit them in the admin.
import mongoose from 'mongoose';
import { env, assertEnv } from '../config/env.js';
import { connectDB } from '../config/db.js';
import { Admin, Profile, SiteSettings, Skill, Service } from '../models/index.js';

assertEnv();
await connectDB();

const email = process.env.ADMIN_EMAIL?.toLowerCase();
const password = process.env.ADMIN_PASSWORD;
if (!email || !password) throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD in .env first');

if (await Admin.exists({ email })) {
  console.log(`Admin ${email} already exists, skipping`);
} else {
  await Admin.create({ name: process.env.ADMIN_NAME || 'Admin', email, password, role: 'admin' });
  console.log(`Created admin ${email}`);
}

if (!(await Profile.exists())) { await Profile.create({}); console.log('Created empty profile (fill it in from /admin/profile)'); }
if (!(await SiteSettings.exists())) { await SiteSettings.create({}); console.log('Created default site settings'); }

const skills = {
  Frontend: [['HTML5', 'html5'], ['CSS3', 'css3'], ['JavaScript', 'javascript'], ['React.js', 'react'], ['Redux Toolkit', 'redux'], ['Tailwind CSS', 'tailwindcss'], ['Bootstrap', 'bootstrap'], ['Responsive Design', '']],
  Backend: [['Node.js', 'nodejs'], ['Express.js', 'express'], ['REST APIs', ''], ['Authentication and Authorization', ''], ['JWT', ''], ['Middleware', ''], ['MVC Architecture', '']],
  Database: [['MongoDB', 'mongodb'], ['Mongoose', 'mongoose'], ['MySQL', 'mysql']],
  'Development Tools': [['Git', 'git'], ['GitHub', 'github'], ['VS Code', 'vscode'], ['Postman', 'postman'], ['npm', 'npm'], ['Vite', 'vitejs']],
  'Additional Skills': [['API Integration', ''], ['CRUD Operations', ''], ['Debugging', ''], ['Deployment', ''], ['Problem Solving', '']],
};
if (!(await Skill.exists())) {
  let order = 0;
  const docs = Object.entries(skills).flatMap(([category, list]) => list.map(([name, logo]) => ({ name, category, logo, level: 50, order: order++ })));
  await Skill.insertMany(docs);
  console.log(`Added ${docs.length} skills with placeholder level 50. Adjust them honestly in the admin.`);
}

const services = [
  ['Full Stack Web Development', 'Layers', 'End-to-end web applications, from database design to a polished interface.'],
  ['React.js Development', 'Atom', 'Component-driven interfaces with clean state management and routing.'],
  ['REST API Development', 'Webhook', 'Documented, validated and secured APIs built with Node.js and Express.'],
  ['Backend Development', 'Server', 'Authentication, business logic and integrations on a maintainable MVC structure.'],
  ['MongoDB Database Design', 'Database', 'Schemas, relations and indexes designed around how your data is used.'],
  ['Website Optimization', 'Gauge', 'Faster loading, better accessibility and cleaner production builds.'],
  ['Responsive Website Development', 'Smartphone', 'Layouts that work across phones, tablets and desktops.'],
  ['Website Maintenance', 'Wrench', 'Bug fixes, updates and small improvements after launch.'],
];
if (!(await Service.exists())) {
  await Service.insertMany(services.map(([title, icon, description], order) => ({ title, icon, description, order })));
  console.log('Added service cards from the spec (editable in the admin).');
}

await mongoose.connection.close();
console.log('Seed complete.');
