import 'dotenv/config';
import app from './app.js';
import { connectDB } from './config/db.js';

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32)
  throw new Error('Set JWT_SECRET in .env (32+ characters)');

try {
  await connectDB();
} catch (err) {
  console.error(`MongoDB connection failed: ${err.message}`);
  process.exit(1);
}

const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`API on http://localhost:${port}`));
