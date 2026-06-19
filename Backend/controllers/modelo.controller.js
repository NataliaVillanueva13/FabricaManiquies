import pool from '../config/db.js'; // Ajustá la ruta si tu archivo de conexión se llama distinto
import { crearError } from '../middleware/errorHandler.js';

const SEXOS_VALIDOS = ["M", "F"];
const EDADES_VALIDAS = ["ADULTO", "INFANTIL"];

export const getModelos = async (req, res, next) => {
  try {
    const [modelos] = await pool.query('SELECT * FROM modelos');
    res.json(modelos);
  } catch (error) {
    next(crearError("Error al obtener modelos de la base de datos", 500));
  }
};

export const getModeloById = async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM modelos WHERE id_modelo = ?', [req.params.id]);
    if (rows.length === 0) return next(crearError("Modelo no encontrado", 404));
    res.json(rows[0]);
  } catch (error) {
    next(crearError("Error en la base de datos", 500));
  }
};

export const createModelo = async (req, res, next) => {
  const { nombre, sexo, edad } = req.body;

  if (!sexo || !edad) return next(crearError("Los campos 'sexo' y 'edad' son obligatorios"));
  if (!SEXOS_VALIDOS.includes(sexo.toUpperCase()))
    return next(crearError(`'sexo' debe ser uno de: ${SEXOS_VALIDOS.join(", ")}`));
  if (!EDADES_VALIDAS.includes(edad.toUpperCase()))
    return next(crearError(`'edad' debe ser uno de: ${EDADES_VALIDAS.join(", ")}`));

  try {
    const sexoNorm = sexo.toUpperCase();
    const edadNorm = edad.toUpperCase();

    const [result] = await pool.query(
      'INSERT INTO modelos (nombre, sexo, edad) VALUES (?, ?, ?)',
      [nombre || null, sexoNorm, edadNorm]
    );

    res.status(201).json({ id_modelo: result.insertId, nombre, sexo: sexoNorm, edad: edadNorm });
  } catch (error) {
    next(crearError("Error al crear el modelo en la base de datos", 500));
  }
};

export const deleteModelo = async (req, res, next) => {
  try {
    const [result] = await pool.query('DELETE FROM modelos WHERE id_modelo = ?', [req.params.id]);
    
    if (result.affectedRows === 0) return next(crearError("Modelo no encontrado", 404));
    res.json({ mensaje: "Modelo eliminado correctamente" });
  } catch (error) {
    // Si el modelo está en uso por alguna pieza o maniquí, MySQL bloquea el borrado.
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      return next(crearError("No se puede eliminar: el modelo está en uso por piezas o maniquíes", 409));
    }
    next(crearError("Error al eliminar en la base de datos", 500));
  }
};