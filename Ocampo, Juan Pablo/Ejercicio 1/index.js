import express from "express";
import mysql from "mysql2/promise";

// Conexión a base de datos
const db = await mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
});

const app = express();
const port = 3000;

// interpreta el body como JSON
app.use(express.json());


app.get("/", (req, res) => {
  res.send("API de rectangulos funcionando");
});

// obtener detalle de un rectángulo
app.get("/rectangulos/:id", async (req, res) => {
  const id = Number(req.params.id);
  const [rows] = await db.execute("SELECT * FROM rectangulos WHERE id=?", [id]);

  if (rows.length === 0) {
    return res.status(404).json({ success: false, message: "Rectangulo no encontrado" });
  }

  res.json({ success: true, data: rows[0] });
});

// obtener los rectangulos
app.get("/rectangulos", async (req, res) => {
  const [rows] = await db.execute("SELECT * FROM rectangulos");
  res.json({ success: true, data: rows });
});

// Validación de lados
function validarLados(ladoA, ladoB) {
  if (typeof ladoA !== "number" || typeof ladoB !== "number") 
    {
        return "Los lados deben ser números";
    }
  if (ladoA <= 0 || ladoB <= 0) 
    {
        return "Los lados deben ser mayores a cero";
    }
  return null;
}

// Crear rectángulo
app.post("/rectangulos", async (req, res) => {
  const { ladoA, ladoB } = req.body;

  const error = validarLados(ladoA, ladoB);
  if (error)
 {
    return res.status(400).json({ success: false, message: error });
  }

  const perimetro = 2 * (ladoA + ladoB);
  const superficie = ladoA * ladoB;

  const [resultado] = await db.execute(
    "INSERT INTO rectangulos (ladoA, ladoB, perimetro, superficie) VALUES (?,?,?,?)",
    [ladoA, ladoB, perimetro, superficie]
  );

  res.status(201).json({
    success: true,
    data: { id: resultado.insertId, ladoA, ladoB, perimetro, superficie },
  });
});

// Modificar rectángulo
app.put("/rectangulos/:id", async (req, res) => {
  const id = Number(req.params.id);
  const { ladoA, ladoB } = req.body;

  const error = validarLados(ladoA, ladoB);
  if (error) {
    return res.status(400).json({ success: false, message: error });
  }

  const perimetro = 2 * (ladoA + ladoB);
  const superficie = ladoA * ladoB;

  const [resultado] = await db.execute(
    "UPDATE rectangulos SET ladoA=?, ladoB=?, perimetro=?, superficie=? WHERE id=?",
    [ladoA, ladoB, perimetro, superficie, id]
  );

  res.json({
    success: true,
    data: { id, ladoA, ladoB, perimetro, superficie },
  });
});


// Eliminar rectangulo
app.delete("/rectangulos/:id", async (req, res) => {
  const id = Number(req.params.id);
  await db.execute("DELETE FROM rectangulos WHERE id=?", [id]);
  res.json({ success: true, data: id });
});

app.listen(port, () => {
  console.log(`La API funciona en ${port}`);
});