import express from "express";
import { db } from "./db.js";

const router = express.Router();

// obtener todas las tareas con filtro 
router.get("/", async (req, res) => {
  const { completadas } = req.query;
  let sql = "SELECT * FROM tareas";
  const params = [];

  if (completadas === "true") {
    sql += " WHERE completada = 1";
  } else if (completadas === "false") {
    sql += " WHERE completada = 0";
  }

  const [rows] = await db.execute(sql, params);
  res.json({ success: true, data: rows });
});

// obtener detalle de tarea
router.get("/:id", async (req, res) => {
  const id = Number(req.params.id);
  const [rows] = await db.execute("SELECT * FROM tareas WHERE id = ?", [id]);

  if (rows.length === 0) {
    return res.status(404).json({ success: false, message: "tarea no encontrada" });
  }

  res.json({ success: true, data: rows[0] });
});

// crear tarea 
router.post("/", async (req, res) => {
  const { nombre, completada } = req.body;

  const [existe] = await db.execute("SELECT * FROM tareas WHERE nombre = ?", [nombre]);
  if (existe.length > 0) {
    return res.status(400).json({ success: false, message: "la tarea ya existe" });
  }

  const [result] = await db.execute(
    "INSERT INTO tareas (nombre, completada) VALUES (?, ?)",
    [nombre, completada ? 1 : 0]
  );

  res.status(201).json({
    success: true,
    data: { id: result.insertId, nombre, completada },
  });
});

// PUT modificar tarea
router.put("/:id", async (req, res) => {
  const id = Number(req.params.id);
  const { nombre, completada } = req.body;

  await db.execute(
    "UPDATE tareas SET nombre = ?, completada = ? WHERE id = ?",
    [nombre, completada ? 1 : 0, id]
  );

  res.json({ success: true, data: { id, nombre, completada } });
});

// DELETE eliminar tarea
router.delete("/:id", async (req, res) => {
  const id = Number(req.params.id);
  await db.execute("DELETE FROM tareas WHERE id = ?", [id]);
  res.json({ success: true, data: id });
});

export default router;