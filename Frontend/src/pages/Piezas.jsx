import { useState, useEffect } from "react";
import { useStore } from "../store";
import Modal from "../components/Modal";
import { IconPlus, IconTrash } from "../components/Icons";

const TIPOS = [
  { key: "cabezas", label: "Cabezas" },
  { key: "torsos", label: "Torsos" },
  { key: "brazos", label: "Brazos" },
  { key: "piernas", label: "Piernas" },
];

const todayISO = () => new Date().toISOString().split("T")[0];

const emptyForm = {
  fecha_fabricacion: todayISO(),
  id_color: "",
  id_material: "",
  id_modelo: "",
  talle: "MEDIANO",
  lado: "IZQUIERDO"
};

export default function Piezas() {
  const { state } = useStore(); // Traemos los catálogos del store
  const [tipoActual, setTipoActual] = useState("cabezas");
  const [piezas, setPiezas] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [errorMsg, setErrorMsg] = useState("");

  // Cada vez que cambiamos de pestaña, buscamos las piezas en MySQL
  useEffect(() => {
    const fetchPiezas = async () => {
      try {
        const res = await fetch(`http://localhost:3000/${tipoActual}`);
        const data = await res.json();
        setPiezas(data);
      } catch (error) {
        console.error(`Error al cargar ${tipoActual}:`, error);
      }
    };
    fetchPiezas();
  }, [tipoActual]);

  const handleSave = async () => {
    // Validamos que se hayan seleccionado los 3 catálogos base
    if (!form.id_color || !form.id_material || !form.id_modelo) {
      setErrorMsg("Color, Material y Modelo son obligatorios.");
      return;
    }

    // Armamos el objeto dependiendo de la pieza que estamos creando
    const payload = {
      fecha_fabricacion: form.fecha_fabricacion,
      id_color: Number(form.id_color),
      id_material: Number(form.id_material),
      id_modelo: Number(form.id_modelo),
    };

    if (tipoActual === "torsos") payload.talle = form.talle;
    if (tipoActual === "brazos" || tipoActual === "piernas") payload.lado = form.lado;

    try {
      const res = await fetch(`http://localhost:3000/${tipoActual}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.mensaje || "Error al crear la pieza");

      // Actualizamos la tabla localmente sin tener que recargar la página
      setPiezas([...piezas, data]);
      setModalOpen(false);
      setForm(emptyForm);
    } catch (error) {
      setErrorMsg(error.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("¿Seguro que querés eliminar esta pieza?")) return;

    try {
      const res = await fetch(`http://localhost:3000/${tipoActual}/${id}`, { method: "DELETE" });
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.mensaje || "Error al eliminar la pieza");

      // Si MySQL la borró, la sacamos de la pantalla
      const idKey = `id_${tipoActual.slice(0, -1)}`; // ej: "id_cabeza"
      setPiezas(piezas.filter(p => p[idKey] !== id));
    } catch (error) {
      setErrorMsg(error.message);
    }
  };

  // Funciones de ayuda para mostrar los nombres en vez de los IDs en la tabla
  const getNombre = (lista, idKey, idValue, nombreKey = "nombre") => {
    const item = lista.find(x => x[idKey] === idValue);
    return item ? item[nombreKey] : `ID ${idValue}`;
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Gestión de Piezas</h1>
          <p className="page-subtitle">Fabricación individual de partes</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setForm(emptyForm); setModalOpen(true); }}>
          <IconPlus size={14} /> Fabricar {tipoActual.slice(0, -1)}
        </button>
      </div>

      {/* Navegación por pestañas */}
      <div style={{ display: "flex", gap: 10, marginBottom: 20, borderBottom: "1px solid var(--border)", paddingBottom: 10 }}>
        {TIPOS.map(t => (
          <button 
            key={t.key} 
            className={`btn ${tipoActual === t.key ? 'btn-primary' : ''}`}
            onClick={() => setTipoActual(t.key)}
            style={{ borderRadius: 20 }}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="table-wrap">
        {piezas.length === 0 ? (
          <div className="empty-state"><p>No hay {tipoActual} en stock</p></div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Fabricación</th>
                <th>Modelo</th>
                <th>Color</th>
                <th>Material</th>
                {tipoActual === "torsos" && <th>Talle</th>}
                {(tipoActual === "brazos" || tipoActual === "piernas") && <th>Lado</th>}
                <th style={{ textAlign: "right" }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {piezas.map((p) => {
                const idProp = `id_${tipoActual.slice(0, -1)}`;
                const id = p[idProp];
                return (
                  <tr key={id}>
                    <td><span className="chip">#{id}</span></td>
                    <td>{p.fecha_fabricacion.split('T')[0]}</td>
                    <td>{getNombre(state.modelos, 'id_modelo', p.id_modelo, 'nombre')}</td>
                    <td>{getNombre(state.colores, 'id_color', p.id_color)}</td>
                    <td>{getNombre(state.materiales, 'id_material', p.id_material)}</td>
                    
                    {tipoActual === "torsos" && <td><span className="badge badge-gray">{p.talle}</span></td>}
                    {(tipoActual === "brazos" || tipoActual === "piernas") && <td><span className="badge badge-gray">{p.lado}</span></td>}
                    
                    <td style={{ textAlign: "right" }}>
                      <button className="btn btn-icon btn-danger" onClick={() => handleDelete(id)}><IconTrash /></button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {modalOpen && (
        <Modal title={`Fabricar nueva ${tipoActual.slice(0, -1)}`} onClose={() => setModalOpen(false)}
          footer={<><button className="btn" onClick={() => setModalOpen(false)}>Cancelar</button><button className="btn btn-primary" onClick={handleSave}>Guardar</button></>}
        >
          <div className="form-group">
            <label className="form-label">Fecha de fabricación</label>
            <input type="date" className="form-control" value={form.fecha_fabricacion} onChange={(e) => setForm({...form, fecha_fabricacion: e.target.value})} />
          </div>

          <div className="form-group">
            <label className="form-label">Modelo base</label>
            <select className="form-control" value={form.id_modelo} onChange={(e) => setForm({...form, id_modelo: e.target.value})}>
              <option value="">Seleccionar modelo...</option>
              {state.modelos.map(m => <option key={m.id_modelo} value={m.id_modelo}>{m.nombre} ({m.sexo}-{m.edad})</option>)}
            </select>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Color</label>
              <select className="form-control" value={form.id_color} onChange={(e) => setForm({...form, id_color: e.target.value})}>
                <option value="">Seleccionar...</option>
                {state.colores.map(c => <option key={c.id_color} value={c.id_color}>{c.nombre}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Material</label>
              <select className="form-control" value={form.id_material} onChange={(e) => setForm({...form, id_material: e.target.value})}>
                <option value="">Seleccionar...</option>
                {state.materiales.map(m => <option key={m.id_material} value={m.id_material}>{m.nombre}</option>)}
              </select>
            </div>
          </div>

          {/* Campos dinámicos según el tipo de pieza */}
          {tipoActual === "torsos" && (
            <div className="form-group">
              <label className="form-label">Talle</label>
              <select className="form-control" value={form.talle} onChange={(e) => setForm({...form, talle: e.target.value})}>
                <option value="CHICO">Chico</option>
                <option value="MEDIANO">Mediano</option>
                <option value="LARGO">Largo</option>
              </select>
            </div>
          )}

          {(tipoActual === "brazos" || tipoActual === "piernas") && (
            <div className="form-group">
              <label className="form-label">Lado</label>
              <select className="form-control" value={form.lado} onChange={(e) => setForm({...form, lado: e.target.value})}>
                <option value="IZQUIERDO">Izquierdo</option>
                <option value="DERECHO">Derecho</option>
              </select>
            </div>
          )}
        </Modal>
      )}

      {errorMsg && (
        <Modal title="Atención" onClose={() => setErrorMsg("")} footer={<button className="btn btn-primary" onClick={() => setErrorMsg("")}>Entendido</button>}>
          <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>{errorMsg}</p>
        </Modal>
      )}
    </div>
  );
}