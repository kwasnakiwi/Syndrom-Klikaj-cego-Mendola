import express from 'express';
import cors from 'cors';
import { testDbConnection } from './db.js';
import authRoutes from './routes/auth.js';
import clicksRoutes from './routes/clicks.js';
import settingsRoutes from "./routes/settings.js"

const app = express();
app.use(cors());
app.use(express.json());

testDbConnection();

app.use('/api/auth', authRoutes);
app.use('/api/clicks', clicksRoutes);
app.use("/api/settings", settingsRoutes);

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`API działa na http://localhost:${PORT}`));
