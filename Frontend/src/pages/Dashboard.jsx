import { Link } from "react-router-dom";
import { useStore } from "../store";

export default function Dashboard() {
  const { state } = useStore();

  // El state ahora se alimenta automáticamente de tu base de datos MySQL 
  // gracias al useEffect que pusimos en store.jsx
  const stats = [
    { label: "Maniquíes", value: state.maniquies.length, color: "teal", path: "/maniquies" },
    { label: "Modelos", value: state.modelos.length, color: "coral", path: "/modelos" },
    { label: "Colores", value: state.colores.length, color: "blue", path: "/colores" },
    { label: "Materiales", value: state.materiales.length, color: "amber", path: "/materiales" },
  ];

  const modeloLabel = (m) => {
    const sexo = m.sexo === "F" ? "Femenino" : "Masculino";
    const edad = m.edad === "ADULTO" ? "Adulto" : "Infantil";
    return `${m.nombre ? m.nombre + " (" : ""}${sexo} · ${edad}${m.nombre ? ")" : ""}`;
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Panel general</h1>
          <p className="page-subtitle">Resumen del estado de la fábrica</p>
        </div>
      </div>

      <div className="dashboard-grid">
        {stats.map((s) => (
          <Link to={s.path} key={s.label} style={{ textDecoration: "none" }}>
            <div className="dash-card">
              <div className={`dash-card-icon ${s.color}`}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <rect x="3" y="3" width="18" height="18" rx="3" />
                </svg>
              </div>
              <div className="dash-card-body">
                <div className="dash-card-value">{s.value}</div>
                <div className="dash-card-label">{s.label}</div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
        {/* Últimos maniquíes */}
        <div className="table-wrap">
          <div style={{ padding: "12px 14px", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 13, fontWeight: 500 }}>Últimos maniquíes</span>
            <Link to="/maniquies" style={{ fontSize: 12, color: "var(--text-muted)" }}>Ver todos →</Link>
          </div>
          {state.maniquies.length === 0 ? (
            <div className="empty-state"><p>Sin maniquíes aún</p></div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Ensamblaje</th>
                  <th>Modelo</th>
                </tr>
              </thead>
              <tbody>
                {[...state.maniquies].slice(-5).reverse().map((m) => {
                  const modelo = state.modelos.find((mo) => mo.id_modelo === m.id_modelo);
                  return (
                    <tr key={m.id_maniqui}>
                      <td><span className="chip">#{m.id_maniqui}</span></td>
                      <td>{m.fecha_ensamblaje}</td>
                      <td>{modelo ? modeloLabel(modelo) : "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Colores disponibles */}
        <div className="table-wrap">
          <div style={{ padding: "12px 14px", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 13, fontWeight: 500 }}>Colores disponibles</span>
            <Link to="/colores" style={{ fontSize: 12, color: "var(--text-muted)" }}>Ver todos →</Link>
          </div>
          {state.colores.length === 0 ? (
            <div className="empty-state"><p>Sin colores aún</p></div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Color</th>
                  <th>Acabado</th>
                </tr>
              </thead>
              <tbody>
                {/* Mostramos solo los últimos 5 colores para no romper el diseño del dashboard */}
                {[...state.colores].slice(-5).reverse().map((c) => (
                  <tr key={c.id_color}>
                    <td>{c.nombre}</td>
                    <td><span className="badge badge-gray">{c.acabado}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}