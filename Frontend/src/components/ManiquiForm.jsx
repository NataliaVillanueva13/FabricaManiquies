import { useState, useEffect } from "react";
import { useStore } from "../store";

export default function ManiquiForm({ initialData, onSave, onCancel }) {
  const { state } = useStore();
  const [form, setForm] = useState(initialData);
  const [stock, setStock] = useState({ cabezas: [], torsos: [], brazos: [], piernas: [] });

  useEffect(() => {
    fetch("http://localhost:3000/stock/disponible")
      .then((res) => res.json())
      .then((data) => {
        if (data.detalle) setStock(data.detalle);
      })
      .catch((err) => console.error("Error al cargar el stock:", err));
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    const numValue = value === "" ? "" : Number(value) || value;
    
    setForm((prevForm) => {
      const nextForm = { ...prevForm, [name]: numValue };
      
      // RESTRICCIÓN: Si el usuario cambia el Modelo o el Material en pleno ensamblaje, 
      // limpiamos las piezas elegidas porque ya no son compatibles.
      if (name === "id_modelo" || name === "id_material") {
        nextForm.id_cabeza = "";
        nextForm.id_torso = "";
        nextForm.id_brazo_izq = "";
        nextForm.id_brazo_der = "";
        nextForm.id_pierna_izq = "";
        nextForm.id_pierna_der = "";
      }
      
      return nextForm;
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(form);
  };

  const formatPieza = (p, tipo) => {
    const color = state.colores.find((c) => c.id_color === p.id_color)?.nombre || "Sin color";
    const id = p[`id_${tipo}`];
    let extra = "";
    if (tipo === "torso") extra = ` - Talle ${p.talle}`;
    if (tipo === "brazo" || tipo === "pierna") extra = ` - ${p.lado}`;
    return `#${id} (${color}${extra})`;
  };

  // --- LÓGICA DE FILTRADO ESTRICTO ---
  // Esta función revisa si una pieza de stock coincide con lo elegido en el formulario
  const isCompatible = (pieza) => {
    if (form.id_modelo && pieza.id_modelo !== form.id_modelo) return false;
    if (form.id_material && pieza.id_material !== form.id_material) return false;
    return true;
  };

  // Aplicamos el filtro a todas las listas de stock
  const cabezasCompatibles = stock.cabezas.filter(isCompatible);
  const torsosCompatibles = stock.torsos.filter(isCompatible);
  const brazosIzqCompatibles = stock.brazos.filter((b) => b.lado === "IZQUIERDO").filter(isCompatible);
  const brazosDerCompatibles = stock.brazos.filter((b) => b.lado === "DERECHO").filter(isCompatible);
  const piernasIzqCompatibles = stock.piernas.filter((p) => p.lado === "IZQUIERDO").filter(isCompatible);
  const piernasDerCompatibles = stock.piernas.filter((p) => p.lado === "DERECHO").filter(isCompatible);

  return (
    <form onSubmit={handleSubmit}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px 16px" }}>
        
        {/* MODELO Y MATERIAL */}
        <div className="form-group">
          <label className="form-label">Modelo a ensamblar</label>
          <select className="form-control" name="id_modelo" value={form.id_modelo} onChange={handleChange} required>
            <option value="">Seleccionar modelo...</option>
            {state.modelos.map((m) => (
              <option key={m.id_modelo} value={m.id_modelo}>{m.nombre} ({m.sexo}-{m.edad})</option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Material (Opcional)</label>
          <select className="form-control" name="id_material" value={form.id_material} onChange={handleChange}>
            <option value="">Ninguno</option>
            {state.materiales.map((m) => (
              <option key={m.id_material} value={m.id_material}>{m.nombre}</option>
            ))}
          </select>
        </div>

        {/* CABEZA Y TORSO */}
        <div className="form-group">
          <label className="form-label">Cabeza</label>
          <select className="form-control" name="id_cabeza" value={form.id_cabeza} onChange={handleChange} required disabled={!form.id_modelo}>
            <option value="">{form.id_modelo ? "Seleccionar cabeza..." : "Elegí un modelo primero"}</option>
            {initialData.id_cabeza && <option value={initialData.id_cabeza}>Cabeza actual (#{initialData.id_cabeza})</option>}
            {cabezasCompatibles.map((p) => <option key={p.id_cabeza} value={p.id_cabeza}>{formatPieza(p, "cabeza")}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Torso</label>
          <select className="form-control" name="id_torso" value={form.id_torso} onChange={handleChange} required disabled={!form.id_modelo}>
            <option value="">{form.id_modelo ? "Seleccionar torso..." : "Elegí un modelo primero"}</option>
            {initialData.id_torso && <option value={initialData.id_torso}>Torso actual (#{initialData.id_torso})</option>}
            {torsosCompatibles.map((p) => <option key={p.id_torso} value={p.id_torso}>{formatPieza(p, "torso")}</option>)}
          </select>
        </div>

        {/* BRAZOS */}
        <div className="form-group">
          <label className="form-label">Brazo Izquierdo</label>
          <select className="form-control" name="id_brazo_izq" value={form.id_brazo_izq} onChange={handleChange} required disabled={!form.id_modelo}>
            <option value="">{form.id_modelo ? "Seleccionar..." : "Elegí un modelo primero"}</option>
            {initialData.id_brazo_izq && <option value={initialData.id_brazo_izq}>Brazo actual (#{initialData.id_brazo_izq})</option>}
            {brazosIzqCompatibles.map((p) => <option key={p.id_brazo} value={p.id_brazo}>{formatPieza(p, "brazo")}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Brazo Derecho</label>
          <select className="form-control" name="id_brazo_der" value={form.id_brazo_der} onChange={handleChange} required disabled={!form.id_modelo}>
            <option value="">{form.id_modelo ? "Seleccionar..." : "Elegí un modelo primero"}</option>
            {initialData.id_brazo_der && <option value={initialData.id_brazo_der}>Brazo actual (#{initialData.id_brazo_der})</option>}
            {brazosDerCompatibles.map((p) => <option key={p.id_brazo} value={p.id_brazo}>{formatPieza(p, "brazo")}</option>)}
          </select>
        </div>

        {/* PIERNAS */}
        <div className="form-group">
          <label className="form-label">Pierna Izquierda</label>
          <select className="form-control" name="id_pierna_izq" value={form.id_pierna_izq} onChange={handleChange} required disabled={!form.id_modelo}>
            <option value="">{form.id_modelo ? "Seleccionar..." : "Elegí un modelo primero"}</option>
            {initialData.id_pierna_izq && <option value={initialData.id_pierna_izq}>Pierna actual (#{initialData.id_pierna_izq})</option>}
            {piernasIzqCompatibles.map((p) => <option key={p.id_pierna} value={p.id_pierna}>{formatPieza(p, "pierna")}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Pierna Derecha</label>
          <select className="form-control" name="id_pierna_der" value={form.id_pierna_der} onChange={handleChange} required disabled={!form.id_modelo}>
            <option value="">{form.id_modelo ? "Seleccionar..." : "Elegí un modelo primero"}</option>
            {initialData.id_pierna_der && <option value={initialData.id_pierna_der}>Pierna actual (#{initialData.id_pierna_der})</option>}
            {piernasDerCompatibles.map((p) => <option key={p.id_pierna} value={p.id_pierna}>{formatPieza(p, "pierna")}</option>)}
          </select>
        </div>
        
        <div className="form-group" style={{ gridColumn: "1 / -1", marginTop: 8 }}>
          <label className="form-label">Fecha de Ensamblaje</label>
          <input type="date" className="form-control" name="fecha_ensamblaje" value={form.fecha_ensamblaje} onChange={handleChange} required />
        </div>
      </div>
      
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 24, paddingTop: 16, borderTop: "1px solid var(--border)" }}>
        <button type="button" className="btn" onClick={onCancel}>Cancelar</button>
        <button type="submit" className="btn btn-primary" disabled={!form.id_modelo}>Guardar</button>
      </div>
    </form>
  );
}
