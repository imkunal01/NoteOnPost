const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
dotenv.config();
const { pool, checkDatabaseConnection } = require("./src/config/database");
const authRoutes = require("./src/routes/authRoutes");

const noteRoutes = require('./src/routes/noteRoutes')

const app = express();
const PORT = process.env.PORT || 5000;
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:3000";

app.use(
  cors({
    origin: CLIENT_URL,
    credentials: true,
  })
);
app.use(express.json());

app.get("/health", (req, res) => {
  res.status(200).json({ ok: true, message: "Backend is running" });
});

app.get("/db-test", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW() AS now");
    res.status(200).json({ ok: true, dbTime: result.rows[0].now });
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message });
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/notes", noteRoutes);

async function startServer() {
  const isDbConnected = await checkDatabaseConnection();
  if (!isDbConnected) {
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
  });
}

startServer();