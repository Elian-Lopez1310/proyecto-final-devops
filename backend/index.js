// backend/index.js
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

// ======= Config =======
const PORT = process.env.PORT || 3000;
const MONGO_URL = process.env.MONGO_URL || "mongodb://localhost:27017/devopsdb";

// ======= Middlewares =======
app.use(cors());               // permite llamadas desde el frontend
app.use(express.json());

// (logs sencillos)
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// ======= Mongoose =======
mongoose.set("strictQuery", true);
(async function connectWithRetry() {
  try {
    await mongoose.connect(MONGO_URL);
    console.log("✅ Conectado a MongoDB:", MONGO_URL);
  } catch (err) {
    console.error("❌ No se pudo conectar a MongoDB. Reintentando en 3s...", err.message);
    setTimeout(connectWithRetry, 3000);
  }
})();

// ======= Modelo =======
const saludoSchema = new mongoose.Schema(
  { mensaje: { type: String, required: true } },
  { timestamps: true }
);
const Saludo = mongoose.model("Saludo", saludoSchema);

// ======= Rutas =======
app.get("/api/health", (_req, res) => {
  const mongoState = mongoose.connection.readyState; // 1=connected
  res.json({
    status: "ok",
    port: PORT,
    mongo: mongoState === 1 ? "connected" : "disconnected",
  });
});

app.get("/", (_req, res) => {
  res.send("✅ Backend DevOps con Docker + MongoDB está arriba 🚀");
});

app.get("/api/saludo", async (_req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ error: "DB no disponible" });
    }
    let saludo = await Saludo.findOne().lean();
    if (!saludo) {
      saludo = await Saludo.create({ mensaje: "Hola DevOps 🌍 desde MongoDB" });
    }
    res.json({ mensaje: saludo.mensaje });
  } catch (err) {
    console.error("Error en GET /api/saludo:", err);
    res.status(500).json({ error: "No se pudo obtener el saludo" });
  }
});

app.post("/api/saludo", async (req, res) => {
  try {
    const { mensaje } = req.body || {};
    if (!mensaje || typeof mensaje !== "string") {
      return res.status(400).json({ error: "mensaje es requerido" });
    }
    let doc = await Saludo.findOne();
    if (!doc) doc = await Saludo.create({ mensaje });
    else { doc.mensaje = mensaje; await doc.save(); }
    res.json({ ok: true, mensaje: doc.mensaje });
  } catch (err) {
    console.error("Error en POST /api/saludo:", err);
    res.status(500).json({ error: "No se pudo guardar el saludo" });
  }
});

// ======= Inicio del servidor =======
app.listen(PORT, () => {
  console.log(`🚀 API escuchando en http://localhost:${PORT}`);
});
