import pool from '../config/db.js';
import { crearError } from '../middleware/errorHandler.js';

export const getManiquies = async (req, res, next) => {
    try {
        // Hacemos un JOIN rápido para traer la info del modelo en la misma consulta
        const [maniquies] = await pool.query(`
            SELECT m.*, CONCAT(mo.sexo, ' - ', mo.edad) AS modelo_info 
            FROM maniquies m
            LEFT JOIN modelos mo ON m.id_modelo = mo.id_modelo
        `);
        res.json(maniquies);
    } catch (error) {
        next(crearError("Error al obtener los maniquíes", 500));
    }
};

export const getManiquiById = async (req, res, next) => {
    try {
        const [rows] = await pool.query(`
            SELECT m.*, CONCAT(mo.sexo, ' - ', mo.edad) AS modelo_info 
            FROM maniquies m
            LEFT JOIN modelos mo ON m.id_modelo = mo.id_modelo
            WHERE m.id_maniqui = ?
        `, [req.params.id]);

        if (rows.length === 0) return next(crearError("Maniquí no encontrado", 404));
        res.json(rows[0]);
    } catch (error) {
        next(crearError("Error en la base de datos", 500));
    }
};

export const createManiqui = async (req, res, next) => {
    const { id_modelo, id_material, id_cabeza, id_torso, id_brazo_izq, id_brazo_der, id_pierna_izq, id_pierna_der, fecha_ensamblaje } = req.body;
    
    // Validación lógica pura (No podés poner el mismo brazo a la izquierda y derecha)
    if (id_brazo_izq === id_brazo_der || id_pierna_izq === id_pierna_der) {
        return next(crearError("Error lógico: No puedes usar la misma pieza para el lado izquierdo y derecho simultáneamente", 400));
    }

    try {
        const [result] = await pool.query(
            `INSERT INTO maniquies 
            (fecha_ensamblaje, id_modelo, id_material, id_cabeza, id_torso, id_brazo_izq, id_brazo_der, id_pierna_izq, id_pierna_der) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [fecha_ensamblaje, id_modelo, id_material || null, id_cabeza, id_torso, id_brazo_izq, id_brazo_der, id_pierna_izq, id_pierna_der]
        );

        res.status(201).json({ 
            mensaje: "Maniquí ensamblado exitosamente", 
            id_maniqui: result.insertId 
        });
    } catch (error) {
        // MySQL lanza ER_DUP_ENTRY si intentás usar un id_cabeza o id_torso que ya está en otro registro.
        if (error.code === 'ER_DUP_ENTRY') {
            return next(crearError("Conflicto de stock: Una o más piezas solicitadas ya están ensambladas en otro maniquí", 409));
        }
        // MySQL lanza ER_NO_REFERENCED_ROW_2 si la pieza enviada directamente no existe en la tabla de piezas.
        if (error.code === 'ER_NO_REFERENCED_ROW_2') {
            return next(crearError("Referencia inválida: El modelo o alguna pieza seleccionada no existe", 400));
        }
        next(crearError("Error al ensamblar maniquí", 500));
    }
};

export const updateManiqui = async (req, res, next) => {
    const { id_modelo, id_material, id_cabeza, id_torso, id_brazo_izq, id_brazo_der, id_pierna_izq, id_pierna_der, fecha_ensamblaje } = req.body;

    if (id_brazo_izq === id_brazo_der || id_pierna_izq === id_pierna_der) {
        return next(crearError("Error lógico: No puedes tener la misma pieza en ambos lados", 400));
    }

    try {
        const [result] = await pool.query(
            `UPDATE maniquies SET 
            fecha_ensamblaje = ?, id_modelo = ?, id_material = ?, id_cabeza = ?, id_torso = ?, 
            id_brazo_izq = ?, id_brazo_der = ?, id_pierna_izq = ?, id_pierna_der = ?
            WHERE id_maniqui = ?`,
            [fecha_ensamblaje, id_modelo, id_material || null, id_cabeza, id_torso, id_brazo_izq, id_brazo_der, id_pierna_izq, id_pierna_der, req.params.id]
        );

        if (result.affectedRows === 0) return next(crearError("Maniquí no encontrado", 404));
        res.json({ mensaje: "Maniquí actualizado exitosamente" });

    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') return next(crearError("Conflicto de stock: Una o más piezas nuevas ya están en uso", 409));
        if (error.code === 'ER_NO_REFERENCED_ROW_2') return next(crearError("Referencia inválida de piezas", 400));
        next(crearError("Error al actualizar maniquí", 500));
    }
};

export const deleteManiqui = async (req, res, next) => {
    try {
        const [result] = await pool.query('DELETE FROM maniquies WHERE id_maniqui = ?', [req.params.id]);
        if (result.affectedRows === 0) return next(crearError("Maniquí no encontrado", 404));
        
        res.json({ mensaje: "Maniquí desarmado exitosamente. Sus piezas han vuelto al stock disponible." });
    } catch (error) {
        next(crearError("Error al eliminar maniquí", 500));
    }
};