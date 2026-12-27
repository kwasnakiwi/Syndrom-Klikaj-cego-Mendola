import express from 'express';
import cors from 'cors';
import { testDbConnection } from './db.js';
import authRoutes from './routes/auth.js';
import clicksRoutes from './routes/clicks.js';

const app = express();
app.use(cors());
app.use(express.json());

testDbConnection();

app.use('/api/auth', authRoutes);
app.use('/api/clicks', clicksRoutes);

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`API działa na http://localhost:${PORT}`));
