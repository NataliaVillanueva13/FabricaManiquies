import { useState } from "react";
import { useStore } from "../store";
import Modal from "../components/Modal";
import { IconPlus, IconEdit, IconTrash } from "../components/Icons";

const emptyForm = { nombre: "" };

export default function Materiales() {
  const { state, dispatch } = useStore();
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [toDelete, setToDelete] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  const openCreate = () => { setForm(emptyForm); setModal("create"); };
  const openEdit = (item) => { setForm({ nombre: item.nombre }); setModal({ type: "edit", item }); };

  const handleSave = async () => {
    if (!form.nombre.trim()) return;

    try {
      if (modal === "create") {
        const res = await fetch("http://localhost:3000/materiales", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.mensaje || "Error al crear el material");
        
        dispatch({ type: "ADD_MATERIAL", payload: data });
      } else {
        const res = await fetch(`http://localhost:3000/materiales/${modal.item.id_material}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.mensaje || "Error al actualizar el material");

        dispatch({ type: "UPDATE_MATERIAL", payload: { id: modal.item.id_material, data } });
      }
      setModal(null);
    } catch (error) {
      setErrorMsg(error.message);
    }
  };

  const handleDelete = async () => {
    // Validación rápida local para ahorrarle trabajo al backend
    const enUso = state.maniquies.some((m) => m.id_material === toDelete);
    if (enUso) {
      setErrorMsg("No podés eliminar este material porque ya está asignado a un maniquí.");
      setToDelete(null); 
      return;
    }

    try {
      const res = await fetch(`http://localhost:3000/materiales/${toDelete}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.mensaje || "Error al eliminar");

      dispatch({ type: "DELETE_MATERIAL", payload: toDelete });
      setToDelete(null);
    } catch (error) {
      setErrorMsg(error.message);
      setToDelete(null);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Materiales</h1>
          <p className="page-subtitle">{state.materiales.length} registros disponibles</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>
          <IconPlus size={14} /> Agregar material
        </button>
      </div>

      <div className="table-wrap">
        {state.materiales.length === 0 ? (
          <div className="empty-state"><p>Sin materiales registrados</p></div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th style={{ textAlign: "right" }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {state.materiales.map((m) => (
                <tr key={m.id_material}>
                  <td><span className="chip">{m.id_material}</span></td>
                  <td>{m.nombre}</td>
                  <td style={{ textAlign: "right" }}>
                    <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                      <button className="btn btn-icon" onClick={() => openEdit(m)}><IconEdit /></button>
                      <button className="btn btn-icon btn-danger" onClick={() => setToDelete(m.id_material)}><IconTrash /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modal && (
        <Modal
          title={modal === "create" ? "Nuevo material" : "Editar material"}
          onClose={() => setModal(null)}
          footer={
            <>
              <button className="btn" onClick={() => setModal(null)}>Cancelar</button>
              <button className="btn btn-primary" onClick={handleSave}>Guardar</button>
            </>
          }
        >
          <div className="form-group">
            <label className="form-label">Nombre</label>
            <input className="form-control" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} placeholder="Ej: Fibra de vidrio" />
          </div>
        </Modal>
      )}

      {toDelete && (
        <Modal
          title="Confirmar eliminación"
          onClose={() => setToDelete(null)}
          footer={
            <>
              <button className="btn" onClick={() => setToDelete(null)}>Cancelar</button>
              <button className="btn btn-danger" onClick={handleDelete}>Eliminar</button>
            </>
          }
        >
          <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>¿Seguro que querés eliminar este material?</p>
        </Modal>
      )}

      {errorMsg && (
        <Modal title="Acción denegada" onClose={() => setErrorMsg("")} footer={<button className="btn btn-primary" onClick={() => setErrorMsg("")}>Entendido</button>}>
          <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>{errorMsg}</p>
        </Modal>
      )}
    </div>
  );
}