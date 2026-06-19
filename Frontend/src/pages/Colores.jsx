import { useState } from "react";
import { useStore } from "../store";
import Modal from "../components/Modal";
import { IconPlus, IconEdit, IconTrash } from "../components/Icons";
import { ACABADOS } from "../constants";

const emptyForm = { nombre: "", acabado: "Mate" };

export default function Colores() {
  const { state, dispatch } = useStore();
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [toDelete, setToDelete] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  const openCreate = () => { setForm(emptyForm); setModal("create"); };
  const openEdit = (item) => { setForm({ nombre: item.nombre, acabado: item.acabado }); setModal({ type: "edit", item }); };

  const handleSave = async () => {
    if (!form.nombre.trim()) return;

    try {
      if (modal === "create") {
        const res = await fetch("http://localhost:3000/colores", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        
        const data = await res.json();
        if (!res.ok) throw new Error(data.mensaje || "Error al crear el color");
        
        dispatch({ type: "ADD_COLOR", payload: data });
      } else {
        const res = await fetch(`http://localhost:3000/colores/${modal.item.id_color}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        
        const data = await res.json();
        if (!res.ok) throw new Error(data.mensaje || "Error al actualizar el color");

        dispatch({ type: "UPDATE_COLOR", payload: { id: modal.item.id_color, data } });
      }
      setModal(null);
    } catch (error) {
      setErrorMsg(error.message);
    }
  };

  const handleDelete = async () => {
    const colorEnUso = state.maniquies.some(
      (m) =>
        m.id_cabeza === toDelete || m.id_torso === toDelete ||
        m.id_brazo_izq === toDelete || m.id_brazo_der === toDelete ||
        m.id_pierna_izq === toDelete || m.id_pierna_der === toDelete
    );

    if (colorEnUso) {
      setErrorMsg("No podés eliminar este color porque está siendo usado.");
      setToDelete(null); 
      return; 
    }

    try {
      const res = await fetch(`http://localhost:3000/colores/${toDelete}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.mensaje || "Error al eliminar");

      dispatch({ type: "DELETE_COLOR", payload: toDelete });
      setToDelete(null);
    } catch (error) {
      setErrorMsg(error.message);
      setToDelete(null);
    }
  };

  const acabadoBadge = (a) => {
    const map = { Mate: "badge-gray", Brillante: "badge-blue", Estándar: "badge-green", Satinado: "badge-warn", Metalizado: "badge-red" };
    return map[a] ?? "badge-gray";
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Colores</h1>
          <p className="page-subtitle">{state.colores.length} registros disponibles</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>
          <IconPlus size={14} /> Agregar color
        </button>
      </div>

      <div className="table-wrap">
        {state.colores.length === 0 ? (
          <div className="empty-state"><p>Sin colores registrados</p></div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th>Acabado</th>
                <th style={{ textAlign: "right" }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {state.colores.map((c) => (
                <tr key={c.id_color}>
                  <td><span className="chip">{c.id_color}</span></td>
                  <td>{c.nombre}</td>
                  <td><span className={`badge ${acabadoBadge(c.acabado)}`}>{c.acabado}</span></td>
                  <td style={{ textAlign: "right" }}>
                    <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                      <button className="btn btn-icon" onClick={() => openEdit(c)}><IconEdit /></button>
                      <button className="btn btn-icon btn-danger" onClick={() => setToDelete(c.id_color)}><IconTrash /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modal && (
        <Modal title={modal === "create" ? "Nuevo color" : "Editar color"} onClose={() => setModal(null)}
          footer={<><button className="btn" onClick={() => setModal(null)}>Cancelar</button><button className="btn btn-primary" onClick={handleSave}>Guardar</button></>}
        >
          <div className="form-group">
            <label className="form-label">Nombre</label>
            <input className="form-control" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Acabado</label>
            <select className="form-control" value={form.acabado} onChange={(e) => setForm({ ...form, acabado: e.target.value })}>
              {ACABADOS.map((a) => <option key={a}>{a}</option>)}
            </select>
          </div>
        </Modal>
      )}

      {errorMsg && (
        <Modal title="Acción denegada" onClose={() => setErrorMsg("")} footer={<button className="btn btn-primary" onClick={() => setErrorMsg("")}>Entendido</button>}>
          <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>{errorMsg}</p>
        </Modal>
      )}

      {toDelete && (
        <Modal title="Confirmar eliminación" onClose={() => setToDelete(null)} footer={<><button className="btn" onClick={() => setToDelete(null)}>Cancelar</button><button className="btn btn-danger" onClick={handleDelete}>Eliminar</button></>}>
          <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>¿Seguro que querés eliminar este color?</p>
        </Modal>
      )}
    </div>
  );
}