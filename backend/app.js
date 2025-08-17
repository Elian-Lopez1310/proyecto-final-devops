// backend/app.js
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

// ===== Config =====
const DEFAULT_MONGO = "mongodb://localhost:27017/devopsdb";
const MONGO_URL = process.env.MONGO_URL || DEFAULT_MONGO;

// ===== Middlewares =====
app.use(cors());
app.use(express.json());

// ===== Mongoose (sin abrir puerto aquí) =====
mongoose.set("strictQuery", true);

// función reutilizable: server real y tests la llaman
async function connectDB(uri = MONGO_URL) {
  if (mongoose.connection.readyState === 1) return; // ya conectado
  await mongoose.connect(uri);
  console.log("✅ Conectado a MongoDB:", uri);
}

// ===== Modelo =====
const saludoSchema = new mongoose.Schema(
  { mensaje: { type: String, required: true } },
  { timestamps: true }
);
const Saludo = mongoose.model("Saludo", saludoSchema);

// ===== Rutas =====
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    mongo: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  });
});

app.get("/", (_req, res) => {
  res.send("✅ Backend DevOps activo 🚀");
});

app.get("/api/saludo", async (_req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ error: "DB no disponible" });
    }
    let saludo = await Saludo.findOne().lean();
    if (!saludo) saludo = await Saludo.create({ mensaje: "Hola DevOps 🌍 desde MongoDB" });
    res.json({ mensaje: saludo.mensaje });
  } catch (e) {
    console.error("GET /api/saludo ->", e);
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
  } catch (e) {
    console.error("POST /api/saludo ->", e);
    res.status(500).json({ error: "No se pudo guardar el saludo" });
  }
});

// ===== Export =====
module.exports = { app, connectDB, mongoose };
