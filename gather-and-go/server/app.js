import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import api from './routes/index.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();
app.set('trust proxy', Number(process.env.TRUST_PROXY || 0));
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json({ limit: '200kb' }));
app.use('/api', api);
app.use((req, res) => res.status(404).json({ message: 'Not found' }));
app.use(errorHandler);

export default app;
