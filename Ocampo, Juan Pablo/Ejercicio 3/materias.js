import express from "express";
import { db } from "./db.js";

const router = express.Router();

// Obtener listado de materias
router.get("/", async (req, res) => {
  const [rows] = await db.execute("SELECT * FROM materias ORDER BY nombre");
  res.json({ success: true, data: rows });
});

// Crear materia
router.post("/", async (req, res) => {
  const { nombre } = req.body;
  const [result] = await db.execute("INSERT INTO materias (nombre) VALUES (?)", [nombre]);
  
  res.status(201).json({ success: true, data: { id: result.insertId, nombre } });
});

export default router;