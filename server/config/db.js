import mongoose from 'mongoose';
import { env } from './env.js';
import dns from "node:dns";

    
    dns.setServers([
        '1.1.1.1', //Cloudflare dns
        '8.8.8.8' //google dns
    ])
export async function connectDB() {
  mongoose.set('strictQuery', true);
  await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 10000 });
  console.log(`MongoDB connected: ${mongoose.connection.host}`);
}
