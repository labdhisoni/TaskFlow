import mongoose from 'mongoose';
import { env } from './config/env.js';
import app from './app.js';
await mongoose.connect(env.mongo);
app.listen(env.port, () => console.log(`API on http://localhost:${env.port}`));
