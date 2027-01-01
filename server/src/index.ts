import "dotenv/config";
import express from "express";
import { connectDB } from "./db.js";
import authRouter from "./routes/auth.js";
import applicationRouter from "./routes/application.js";
import { requireAuth } from "./middleware/auth.js";
import { errorHandler } from "./middleware/errorHandler.js";

// Fail fast: refuse to start if required config is missing, instead of
// starting "healthy" and then failing every login or protected request.
const REQUIRED_ENV = ["MONGODB_URI", "JWT_SECRET"];
const missingEnv = REQUIRED_ENV.filter((name) => !process.env[name]);
if (missingEnv.length > 0) {
    console.error(`Missing required env vars: ${missingEnv.join(", ")}`);
    process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());
app.use("/api/auth", authRouter);
app.use("/api/applications", requireAuth, applicationRouter);

app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
});

// Must be registered after all routes so errors from them reach it.
app.use(errorHandler);

await connectDB();

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});