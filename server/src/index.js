import "dotenv/config";
import express from "express";
import cors from "cors";
import { testDbConnection } from "./db.js";
import authRoutes from "./routes/auth.js";
import clicksRoutes from "./routes/clicks.js";
import settingsRoutes from "./routes/settings.js";

const app = express();

const allowedOrigins = (process.env.CORS_ORIGIN ?? "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (
        !origin ||
        /^http:\/\/localhost:\d+$/.test(origin) ||
        allowedOrigins.includes(origin)
      ) {
        return callback(null, true);
      }
      callback(new Error("Not allowed by CORS"));
    },
  })
);

app.use(express.json());

testDbConnection();

app.use("/api/auth", authRoutes);
app.use("/api/clicks", clicksRoutes);
app.use("/api/settings", settingsRoutes);

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Server running on ${PORT}`));
