import express from "express";
import { db } from "./db.js";

const router = express.Router();

// obtener listado de alumnos
router.get("/", async (req, res) => {
  const sql = `
    SELECT a.id, a.nombre, m.nombre AS materia, a.nota1, a.nota2, a.nota3
    FROM alumnos a
    JOIN materias m ON a.materia_id = m.id
    ORDER BY a.nombre
  `;
  const [rows] = await db.execute(sql);
  res.json({ success: true, data: rows });
});

// obtener detalle de alumno
router.get("/:id", async (req, res) => {
  const id = Number(req.params.id);
  const [rows] = await db.execute("SELECT * FROM alumnos WHERE id = ?", [id]);

  if (rows.length === 0) {
    return res.status(404).json({ success: false, message: "alumno no encontrado" });
  }

  res.json({ success: true, data: rows[0] });
});

// POST para crear alumno 
router.post("/", async (req, res) => {
  const { nombre, materiaId, nota1, nota2, nota3 } = req.body;

  const [existe] = await db.execute(
    "SELECT * FROM alumnos WHERE nombre = ? AND materia_id = ?",
    [nombre, materiaId]
  );
  if (existe.length > 0) {
    return res.status(400).json({ success: false, message: "el alumno ya esta registrado en esa materia" });
  }

  const [result] = await db.execute(
    "INSERT INTO alumnos (nombre, materia_id, nota1, nota2, nota3) VALUES (?,?,?,?,?)",
    [nombre, materiaId, nota1, nota2, nota3]
  );

  res.status(201).json({
    success: true,
    data: { id: result.insertId, nombre, materiaId, nota1, nota2, nota3 },
  });
});

// modificar alumno
router.put("/:id", async (req, res) => {
  const id = Number(req.params.id);
  const { nombre, materiaId, nota1, nota2, nota3 } = req.body;

  const [existe] = await db.execute(
    "SELECT * FROM alumnos WHERE nombre = ? AND materia_id = ? AND id != ?",
    [nombre, materiaId, id]
  );
  if (existe.length > 0) {
    return res.status(400).json({ success: false, message: "ya existe otro alumno con ese nombre en esa materia" });
  }

  await db.execute(
    "UPDATE alumnos SET nombre = ?, materia_id = ?, nota1 = ?, nota2 = ?, nota3 = ? WHERE id = ?",
    [nombre, materiaId, nota1, nota2, nota3, id]
  );

  res.json({ success: true, data: { id, nombre, materiaId, nota1, nota2, nota3 } });
});

//eliminar alumno
router.delete("/:id", async (req, res) => {
  const id = Number(req.params.id);
  await db.execute("DELETE FROM alumnos WHERE id = ?", [id]);
  res.json({ success: true, data: id });
});

export default router;