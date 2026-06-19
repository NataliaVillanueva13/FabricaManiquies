import { useState } from "react";
import { useStore } from "../store";
import Modal from "../components/Modal";
import { IconPlus, IconEdit, IconTrash } from "../components/Icons";

const emptyForm = { nombre: "", sexo: "F", edad: "ADULTO" };

export default function Modelos() {
  const { state, dispatch } = useStore();
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [toDelete, setToDelete] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  const openCreate = () => { setForm(emptyForm); setModal("create"); };
  const openEdit = (item) => {
    setForm({ nombre: item.nombre ?? "", sexo: item.sexo, edad: item.edad });
    setModal({ type: "edit", item });
  };

  const isValid = () => form.nombre.trim().length > 0;

  const handleSave = async () => {
    if (!isValid()) return;
    
    try {
      if (modal === "create") {
        const res = await fetch("http://localhost:3000/modelos", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.mensaje || "Error al crear el modelo");

        dispatch({ type: "ADD_MODELO", payload: data });
      } else {
        // En caso de que habilites el PUT en tu backend
        const res = await fetch(`http://localhost:3000/modelos/${modal.item.id_modelo}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.mensaje || "Error al actualizar el modelo");

        dispatch({ type: "UPDATE_MODELO", payload: { id: modal.item.id_modelo, data } });
      }
      setModal(null);
    } catch (error) {
      setErrorMsg(error.message);
    }
  };

  const handleDelete = async () => {
    const enUso = state.maniquies.some((m) => m.id_modelo === toDelete);
    if (enUso) {
      setErrorMsg("No podés eliminar este modelo porque hay maniquíes que lo están utilizando.");
      setToDelete(null);
      return;
    }

    try {
      const res = await fetch(`http://localhost:3000/modelos/${toDelete}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.mensaje || "Error al eliminar");

      dispatch({ type: "DELETE_MODELO", payload: toDelete });
      setToDelete(null);
    } catch (error) {
      setErrorMsg(error.message);
      setToDelete(null);
    }
  };

  const sexoBadge = (s) => s === "F" ? <span className="badge badge-red">Femenino</span> : <span className="badge badge-blue">Masculino</span>;
  const edadBadge = (e) => e === "ADULTO" ? <span className="badge badge-green">Adulto</span> : <span className="badge badge-warn">Infantil</span>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Modelos</h1>
          <p className="page-subtitle">{state.modelos.length} modelos disponibles</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>
          <IconPlus size={14} /> Agregar modelo
        </button>
      </div>

      <div className="table-wrap">
        {state.modelos.length === 0 ? (
          <div className="empty-state"><p>Sin modelos registrados</p></div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th>Sexo</th>
                <th>Edad</th>
                <th style={{ textAlign: "right" }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {state.modelos.map((m) => (
                <tr key={m.id_modelo}>
                  <td><span className="chip">{m.id_modelo}</span></td>
                  <td style={{ fontWeight: 500 }}>{m.nombre ?? "—"}</td>
                  <td>{sexoBadge(m.sexo)}</td>
                  <td>{edadBadge(m.edad)}</td>
                  <td style={{ textAlign: "right" }}>
                    <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                      <button className="btn btn-icon" onClick={() => openEdit(m)}><IconEdit /></button>
                      <button className="btn btn-icon btn-danger" onClick={() => setToDelete(m.id_modelo)}><IconTrash /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modal && (
        <Modal title={modal === "create" ? "Nuevo modelo" : "Editar modelo"} onClose={() => setModal(null)}
          footer={<><button className="btn" onClick={() => setModal(null)}>Cancelar</button><button className="btn btn-primary" onClick={handleSave} disabled={!isValid()}>Guardar</button></>}
        >
          <div className="form-group">
            <label className="form-label">Nombre</label>
            <input className="form-control" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} placeholder="Ej: Serie A2, Vitrina Premium…" autoFocus />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 12px" }}>
            <div className="form-group">
              <label className="form-label">Sexo</label>
              <select className="form-control" value={form.sexo} onChange={(e) => setForm({ ...form, sexo: e.target.value })}>
                <option value="F">Femenino</option>
                <option value="M">Masculino</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Edad</label>
              <select className="form-control" value={form.edad} onChange={(e) => setForm({ ...form, edad: e.target.value })}>
                <option value="ADULTO">Adulto</option>
                <option value="INFANTIL">Infantil</option>
              </select>
            </div>
          </div>
        </Modal>
      )}

      {toDelete && (
        <Modal title="Confirmar eliminación" onClose={() => setToDelete(null)} footer={<><button className="btn" onClick={() => setToDelete(null)}>Cancelar</button><button className="btn btn-danger" onClick={handleDelete}>Eliminar</button></>}>
          <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>¿Seguro que querés eliminar este modelo?</p>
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