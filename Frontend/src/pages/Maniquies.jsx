import { useState } from "react";
import { useStore } from "../store";
import Modal from "../components/Modal";
import { IconPlus, IconEdit, IconTrash } from "../components/Icons";
import ManiquiForm from "../components/ManiquiForm"; 
import { PARTES } from "../constants";

const todayISO = () => new Date().toISOString().split("T")[0];

const emptyForm = () => ({
  id_modelo: "",
  id_material: "",
  id_cabeza: "",
  id_torso: "",
  id_brazo_izq: "",
  id_brazo_der: "",
  id_pierna_izq: "",
  id_pierna_der: "",
  fecha_ensamblaje: todayISO(),
});

function modeloLabel(m) {
  if (!m) return "—";
  const sexo = m.sexo === "F" ? "F" : "M";
  const edad = m.edad === "ADULTO" ? "Adulto" : "Infantil";
  return m.nombre ? `${m.nombre} (${sexo} · ${edad})` : `${sexo} · ${edad}`;
}

function colorLabel(c) {
  return c ? `${c.nombre} (${c.acabado})` : "—";
}

export default function Maniquies() {
  const { state, dispatch } = useStore();
  const [modal, setModal] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [detail, setDetail] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  const colorOptions = state.colores;
  const modeloOptions = state.modelos;
  const materialOptions = state.materiales;

  const openCreate = () => { setModal("create"); };
  const openEdit = (item) => { setModal({ type: "edit", item }); };

  const handleSave = async (payload) => {
    try {
      if (modal === "create") {
        const res = await fetch("http://localhost:3000/maniquies", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.mensaje || "Error al ensamblar maniquí");
        
        // MySQL nos devuelve el nuevo ID autoincremental
        dispatch({ type: "ADD_MANIQUI", payload: { ...payload, id_maniqui: data.id_maniqui } });
      } else {
        const res = await fetch(`http://localhost:3000/maniquies/${modal.item.id_maniqui}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.mensaje || "Error al actualizar maniquí");

        dispatch({ type: "UPDATE_MANIQUI", payload: { id: modal.item.id_maniqui, data: payload } });
      }
      setModal(null);
    } catch (error) {
      setErrorMsg(error.message); // Atrapa errores de stock y de base de datos
    }
  };

  const handleDelete = async () => {
    try {
      const res = await fetch(`http://localhost:3000/maniquies/${toDelete}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.mensaje || "Error al eliminar");

      dispatch({ type: "DELETE_MANIQUI", payload: toDelete });
      setToDelete(null);
    } catch (error) {
      setErrorMsg(error.message);
      setToDelete(null);
    }
  };

  const getColor    = (id) => colorOptions.find((c) => c.id_color === id);
  const getMaterial = (id) => materialOptions.find((m) => m.id_material === id);
  const getModelo   = (id) => modeloOptions.find((m) => m.id_modelo === id);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Maniquíes</h1>
          <p className="page-subtitle">{state.maniquies.length} unidades ensambladas</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>
          <IconPlus size={14} /> Nuevo maniquí
        </button>
      </div>

      <div className="table-wrap">
        {state.maniquies.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🪆</div>
            <p>Sin maniquíes ensamblados aún</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Modelo</th>
                <th>Material</th>
                <th>Cabeza</th>
                <th>Torso</th>
                <th>Fecha ensamblaje</th>
                <th style={{ textAlign: "right" }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {state.maniquies.map((m) => {
                const modelo   = getModelo(m.id_modelo);
                const material = getMaterial(m.id_material);
                const cabeza   = getColor(m.id_cabeza);
                const torso    = getColor(m.id_torso);
                return (
                  <tr key={m.id_maniqui}>
                    <td><span className="chip">#{m.id_maniqui}</span></td>
                    <td>
                      <button
                        style={{ background: "none", border: "none", cursor: "pointer", color: "var(--info)", fontSize: 13, padding: 0, textDecoration: "underline" }}
                        onClick={() => setDetail(m)}
                      >
                        {modeloLabel(modelo)}
                      </button>
                    </td>
                    <td>{material ? material.nombre : "—"}</td>
                    <td>{cabeza ? cabeza.nombre : `Color ${m.id_cabeza}`}</td>
                    <td>{torso ? torso.nombre : `Color ${m.id_torso}`}</td>
                    <td>{m.fecha_ensamblaje}</td>
                    <td style={{ textAlign: "right" }}>
                      <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                        <button className="btn btn-icon" onClick={() => openEdit(m)}><IconEdit /></button>
                        <button className="btn btn-icon btn-danger" onClick={() => setToDelete(m.id_maniqui)}><IconTrash /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {detail && (
        <Modal title={`Maniquí #${detail.id_maniqui}`} onClose={() => setDetail(null)} footer={<button className="btn" onClick={() => setDetail(null)}>Cerrar</button>}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px 16px" }}>
            <div>
              <p style={{ fontSize: 11, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Modelo</p>
              <p style={{ fontSize: 13 }}>{modeloLabel(getModelo(detail.id_modelo))}</p>
            </div>
            <div>
              <p style={{ fontSize: 11, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Material</p>
              <p style={{ fontSize: 13 }}>{getMaterial(detail.id_material)?.nombre ?? "—"}</p>
            </div>
            <div>
              <p style={{ fontSize: 11, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Ensamblaje</p>
              <p style={{ fontSize: 13 }}>{detail.fecha_ensamblaje}</p>
            </div>
            <div />
            {PARTES.map((p) => (
              <div key={p.key}>
                <p style={{ fontSize: 11, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>{p.label}</p>
                <p style={{ fontSize: 13 }}>{colorLabel(getColor(detail[p.key]))}</p>
              </div>
            ))}
          </div>
        </Modal>
      )}

      {modal && (
        <Modal title={modal === "create" ? "Nuevo maniquí" : "Editar maniquí"} onClose={() => setModal(null)}>
          <ManiquiForm
            initialData={modal === "create" ? emptyForm() : {
              id_modelo: modal.item.id_modelo,
              id_material: modal.item.id_material ?? "",
              id_cabeza: modal.item.id_cabeza,
              id_torso: modal.item.id_torso,
              id_brazo_izq: modal.item.id_brazo_izq,
              id_brazo_der: modal.item.id_brazo_der,
              id_pierna_izq: modal.item.id_pierna_izq,
              id_pierna_der: modal.item.id_pierna_der,
              fecha_ensamblaje: modal.item.fecha_ensamblaje,
            }}
            modeloOptions={modeloOptions}
            materialOptions={materialOptions}
            colorOptions={colorOptions}
            onSave={handleSave}
            onCancel={() => setModal(null)}
          />
        </Modal>
      )}

      {toDelete && (
        <Modal title="Eliminar maniquí" onClose={() => setToDelete(null)} footer={<><button className="btn" onClick={() => setToDelete(null)}>Cancelar</button><button className="btn btn-danger" onClick={handleDelete}>Eliminar</button></>}>
          <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>¿Seguro que querés eliminar el maniquí #{toDelete}? Esta acción no se puede deshacer.</p>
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