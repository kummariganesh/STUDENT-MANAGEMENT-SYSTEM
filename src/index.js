const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const dotenv = require("dotenv");
const morgan = require("morgan");

const { connectDb } = require("./lib/db");
const { errorHandler, notFound } = require("./middleware/errors");
const authRoutes = require("./routes/auth.routes");
const studentRoutes = require("./routes/students.routes");

dotenv.config();

const app = express();

// Middleware
app.set("trust proxy", 1);
app.use(helmet());

// CORS FIX: Frontend Vite port 5173 ni allow chesthunnam
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
    credentials: true, // Auth tokens or cookies kosam idi true pettadam best
  })
);

app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));

// Rate Limiter
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 200,
    standardHeaders: "draft-7",
    legacyHeaders: false,
  })
);

// Routes
app.get("/api/health", (req, res) => {
  res.json({ ok: true, message: "Server is healthy mawa!" });
});

app.use("/api/auth", authRoutes);
app.use("/api/students", studentRoutes);

// Error Handling
app.use(notFound);
app.use(errorHandler);

const port = Number(process.env.PORT || 5000);

// Database Connection & Server Start
connectDb(process.env.MONGO_URI)
  .then(() => {
    app.listen(port, () => {
      console.log(`🚀 Server running on http://localhost:${port}`);
      console.log(`👉 Accepting requests from: ${process.env.CLIENT_ORIGIN || "http://localhost:5173"}`);
    });
  })
  .catch((err) => {
    console.error("❌ Failed to start server:", err);
    process.exit(1);
  });