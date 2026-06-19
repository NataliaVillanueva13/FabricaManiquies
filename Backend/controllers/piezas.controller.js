import pool from '../config/db.js';
import { crearError } from '../middleware/errorHandler.js';

const generarControladorPieza = (tabla, idName, extras = []) => {
  return {
    getAll: async (req, res, next) => {
      try {
        const [rows] = await pool.query(`SELECT * FROM ${tabla}`);
        res.json(rows);
      } catch (error) { next(crearError(`Error al obtener ${tabla}`, 500)); }
    },

    getById: async (req, res, next) => {
      try {
        const [rows] = await pool.query(`SELECT * FROM ${tabla} WHERE ${idName} = ?`, [req.params.id]);
        if (rows.length === 0) return next(crearError("Pieza no encontrada", 404));
        res.json(rows[0]);
      } catch (error) { next(crearError("Error en DB", 500)); }
    },

    create: async (req, res, next) => {
      const datos = req.body;
      const campos = ['fecha_fabricacion', 'id_color', 'id_material', 'id_modelo', ...extras];
      const valores = campos.map(c => datos[c]);

      try {
        const placeholders = campos.map(() => '?').join(', ');
        const [result] = await pool.query(
          `INSERT INTO ${tabla} (${campos.join(', ')}) VALUES (${placeholders})`, 
          valores
        );
        res.status(201).json({ [idName]: result.insertId, ...datos });
      } catch (error) {
        if (error.code === 'ER_NO_REFERENCED_ROW_2') return next(crearError("El color, material o modelo especificado no existe", 400));
        next(crearError(`Error al crear en ${tabla}`, 500));
      }
    },

    update: async (req, res, next) => {
      const datos = req.body;
      const campos = ['fecha_fabricacion', 'id_color', 'id_material', 'id_modelo', ...extras];
      const sets = campos.map(c => `${c} = ?`).join(', ');
      const valores = [...campos.map(c => datos[c]), req.params.id];

      try {
        const [result] = await pool.query(`UPDATE ${tabla} SET ${sets} WHERE ${idName} = ?`, valores);
        if (result.affectedRows === 0) return next(crearError("Pieza no encontrada", 404));
        res.json({ mensaje: "Pieza actualizada correctamente" });
      } catch (error) {
        if (error.code === 'ER_NO_REFERENCED_ROW_2') return next(crearError("El color, material o modelo especificado no existe", 400));
        next(crearError(`Error al actualizar en ${tabla}`, 500));
      }
    },

    remove: async (req, res, next) => {
      try {
        const [result] = await pool.query(`DELETE FROM ${tabla} WHERE ${idName} = ?`, [req.params.id]);
        if (result.affectedRows === 0) return next(crearError("Pieza no encontrada", 404));
        res.json({ mensaje: "Pieza eliminada correctamente" });
      } catch (error) {
        if (error.code === 'ER_ROW_IS_REFERENCED_2') return next(crearError("No se puede eliminar: la pieza está ensamblada en un maniquí", 409));
        next(crearError(`Error al eliminar en ${tabla}`, 500));
      }
    }
  };
};

const ctrlCabezas = generarControladorPieza('cabezas', 'id_cabeza');
const ctrlTorsos = generarControladorPieza('torsos', 'id_torso', ['talle']);
const ctrlBrazos = generarControladorPieza('brazos', 'id_brazo', ['lado']);
const ctrlPiernas = generarControladorPieza('piernas', 'id_pierna', ['lado']);

export const getStockDisponible = async (req, res, next) => {
  try {
    // Usamos consultas anidadas para buscar solo las piezas que no existen en la tabla maniquies
    const [cabezas] = await pool.query('SELECT * FROM cabezas WHERE id_cabeza NOT IN (SELECT id_cabeza FROM maniquies)');
    const [torsos] = await pool.query('SELECT * FROM torsos WHERE id_torso NOT IN (SELECT id_torso FROM maniquies)');
    const [brazos] = await pool.query('SELECT * FROM brazos WHERE id_brazo NOT IN (SELECT id_brazo_izq FROM maniquies UNION SELECT id_brazo_der FROM maniquies)');
    const [piernas] = await pool.query('SELECT * FROM piernas WHERE id_pierna NOT IN (SELECT id_pierna_izq FROM maniquies UNION SELECT id_pierna_der FROM maniquies)');

    res.json({
      mensaje: "Stock de piezas disponibles (no ensambladas)",
      totales: { cabezas: cabezas.length, torsos: torsos.length, brazos: brazos.length, piernas: piernas.length },
      detalle: { cabezas, torsos, brazos, piernas }
    });
  } catch (error) { next(crearError("Error al obtener stock disponible", 500)); }
};

export const getStockEnUso = async (req, res, next) => {
  try {
    const [cabezas] = await pool.query('SELECT * FROM cabezas WHERE id_cabeza IN (SELECT id_cabeza FROM maniquies)');
    const [torsos] = await pool.query('SELECT * FROM torsos WHERE id_torso IN (SELECT id_torso FROM maniquies)');
    const [brazos] = await pool.query('SELECT * FROM brazos WHERE id_brazo IN (SELECT id_brazo_izq FROM maniquies UNION SELECT id_brazo_der FROM maniquies)');
    const [piernas] = await pool.query('SELECT * FROM piernas WHERE id_pierna IN (SELECT id_pierna_izq FROM maniquies UNION SELECT id_pierna_der FROM maniquies)');

    res.json({
      mensaje: "Piezas actualmente ensambladas en maniquíes",
      detalle: { cabezas, torsos, brazos, piernas }
    });
  } catch (error) { next(crearError("Error al obtener stock en uso", 500)); }
};

export const getCabezas = ctrlCabezas.getAll;
export const getCabezaById = ctrlCabezas.getById;
export const createCabeza = ctrlCabezas.create;
export const updateCabeza = ctrlCabezas.update;
export const deleteCabeza = ctrlCabezas.remove;

export const getTorsos = ctrlTorsos.getAll;
export const getTorsoById = ctrlTorsos.getById;
export const createTorso = ctrlTorsos.create;
export const updateTorso = ctrlTorsos.update;
export const deleteTorso = ctrlTorsos.remove;

export const getBrazos = ctrlBrazos.getAll;
export const getBrazoById = ctrlBrazos.getById;
export const createBrazo = ctrlBrazos.create;
export const updateBrazo = ctrlBrazos.update;
export const deleteBrazo = ctrlBrazos.remove;

export const getPiernas = ctrlPiernas.getAll;
export const getPiernaById = ctrlPiernas.getById;
export const createPierna = ctrlPiernas.create;
export const updatePierna = ctrlPiernas.update;
export const deletePierna = ctrlPiernas.remove;