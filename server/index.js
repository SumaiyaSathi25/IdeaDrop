import "dotenv/config";

import express from "express";
import cors from "cors";

import connectDB from "./config/db.js";
import ideaRoutes from "./routes/ideaRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";

const app = express();

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  process.env.CLIENT_URL,
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
  }),
);

app.use(express.json({ limit: "20kb" }));

app.get("/", (req, res) => {
  res.send("IdeaDrop API is running!");
});

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "IdeaDrop server is healthy!",
  });
});

app.use("/api/ideas", ideaRoutes);
app.use("/api/admin", adminRoutes);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();
