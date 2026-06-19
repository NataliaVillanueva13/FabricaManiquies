// controllers/catalogo.controller.js
import pool from '../config/db.js';
import { crearError } from '../middleware/errorHandler.js';

// ==========================================
// COLORES
// ==========================================

export const getColores = async (req, res, next) => {
  try {
    const [colores] = await pool.query('SELECT * FROM colores');
    res.json(colores);
  } catch (error) {
    next(crearError("Error al obtener colores de la base de datos", 500));
  }
};

export const getColorById = async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM colores WHERE id_color = ?', [req.params.id]);
    if (rows.length === 0) return next(crearError("Color no encontrado", 404));
    res.json(rows[0]);
  } catch (error) {
    next(crearError("Error en la base de datos", 500));
  }
};

export const createColor = async (req, res, next) => {
  const { nombre, acabado = "Estándar" } = req.body;
  if (!nombre) return next(crearError("El campo 'nombre' es obligatorio"));

  try {
    const [result] = await pool.query(
      'INSERT INTO colores (nombre, acabado) VALUES (?, ?)', 
      [nombre, acabado]
    );
    res.status(201).json({ id_color: result.insertId, nombre, acabado });
  } catch (error) {
    // ER_DUP_ENTRY salta automáticamente gracias al UNIQUE en tu tabla MySQL
    if (error.code === 'ER_DUP_ENTRY') {
      return next(crearError(`Ya existe un color con el nombre '${nombre}'`, 409));
    }
    next(crearError("Error al guardar en la base de datos", 500));
  }
};

export const updateColor = async (req, res, next) => {
  const { nombre, acabado } = req.body;
  
  try {
    // Primero obtenemos el color actual para no sobreescribir con "null" si nos mandan datos parciales
    const [rows] = await pool.query('SELECT * FROM colores WHERE id_color = ?', [req.params.id]);
    if (rows.length === 0) return next(crearError("Color no encontrado", 404));

    const colorActual = rows[0];
    const nuevoNombre = nombre || colorActual.nombre;
    const nuevoAcabado = acabado || colorActual.acabado;

    await pool.query(
      'UPDATE colores SET nombre = ?, acabado = ? WHERE id_color = ?',
      [nuevoNombre, nuevoAcabado, req.params.id]
    );

    res.json({ id_color: parseInt(req.params.id), nombre: nuevoNombre, acabado: nuevoAcabado });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return next(crearError(`Ya existe un color con el nombre '${nombre}'`, 409));
    }
    next(crearError("Error al actualizar el color", 500));
  }
};

export const deleteColor = async (req, res, next) => {
  try {
    const [result] = await pool.query('DELETE FROM colores WHERE id_color = ?', [req.params.id]);
    
    if (result.affectedRows === 0) return next(crearError("Color no encontrado", 404));
    res.json({ mensaje: "Color eliminado correctamente" });
  } catch (error) {
    // MySQL frena el borrado automáticamente gracias a las Foreign Keys
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      return next(crearError("No se puede eliminar: el color está siendo utilizado por alguna pieza", 409));
    }
    next(crearError("Error al eliminar en la base de datos", 500));
  }
};

// ==========================================
// MATERIALES
// ==========================================

export const getMateriales = async (req, res, next) => {
  try {
    const [materiales] = await pool.query('SELECT * FROM materiales');
    res.json(materiales);
  } catch (error) {
    next(crearError("Error al obtener materiales de la base de datos", 500));
  }
};

export const getMaterialById = async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM materiales WHERE id_material = ?', [req.params.id]);
    if (rows.length === 0) return next(crearError("Material no encontrado", 404));
    res.json(rows[0]);
  } catch (error) {
    next(crearError("Error en la base de datos", 500));
  }
};

export const createMaterial = async (req, res, next) => {
  const { nombre } = req.body;
  if (!nombre) return next(crearError("El campo 'nombre' es obligatorio"));

  try {
    const [result] = await pool.query('INSERT INTO materiales (nombre) VALUES (?)', [nombre]);
    res.status(201).json({ id_material: result.insertId, nombre });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return next(crearError(`Ya existe un material con el nombre '${nombre}'`, 409));
    }
    next(crearError("Error al guardar en la base de datos", 500));
  }
};

export const updateMaterial = async (req, res, next) => {
  const { nombre } = req.body;
  if (!nombre) return next(crearError("El campo 'nombre' es obligatorio"));

  try {
    const [result] = await pool.query(
      'UPDATE materiales SET nombre = ? WHERE id_material = ?',
      [nombre, req.params.id]
    );

    if (result.affectedRows === 0) return next(crearError("Material no encontrado", 404));
    res.json({ id_material: parseInt(req.params.id), nombre });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return next(crearError(`Ya existe un material con el nombre '${nombre}'`, 409));
    }
    next(crearError("Error al actualizar el material", 500));
  }
};

export const deleteMaterial = async (req, res, next) => {
  try {
    const [result] = await pool.query('DELETE FROM materiales WHERE id_material = ?', [req.params.id]);
    
    if (result.affectedRows === 0) return next(crearError("Material no encontrado", 404));
    res.json({ mensaje: "Material eliminado correctamente" });
  } catch (error) {
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      return next(crearError("No se puede eliminar: el material está siendo utilizado por alguna pieza", 409));
    }
    next(crearError("Error al eliminar en la base de datos", 500));
  }
};