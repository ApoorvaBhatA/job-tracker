import "dotenv/config";
import express from "express";
import { connectDB } from "./db.js";
import authRouter from "./routes/auth.js";
import applicationRouter from "./routes/application.js";
import { requireAuth } from "./middleware/auth.js";

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());
app.use("/api/auth", authRouter);
app.use("/api/applications", requireAuth, applicationRouter);

app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
});

await connectDB();

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});