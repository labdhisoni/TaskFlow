import 'dotenv/config';
const need = (k) => { if (!process.env[k]) throw new Error(`Missing env var ${k}`); return process.env[k]; };
export const env = {
  port: process.env.PORT || 5000,
  mongo: need('MONGODB_URI'),
  jwtSecret: need('JWT_SECRET'),
  jwtExpires: process.env.JWT_EXPIRES_IN || '7d',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  aiKey: process.env.ANTHROPIC_API_KEY || '',
  aiModel: process.env.AI_MODEL || 'claude-sonnet-4-6',
};
