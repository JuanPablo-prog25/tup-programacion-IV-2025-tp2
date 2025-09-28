import express from "express";
import { conectarDB } from "./db.js";
import tareasRouter from "./tareas.js";

conectarDB();

const app = express();
const port = 3000;

app.use(express.json());

app.get("/", (req, res) => {
  res.send("Ejercicio 2 tareas API funcionando");
});

app.use("/tareas", tareasRouter);

app.listen(port, () => {
  console.log(`La aplicacion esta funcionando en el puerto ${port}`);
});