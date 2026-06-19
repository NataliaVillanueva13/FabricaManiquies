import { useEffect } from "react";

export default function Modal({ title, onClose, children, footer }) {
  useEffect(() => {
    const handler = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]); //[cite: 9]

  return (
    <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      {/* Agregamos atributos de accesibilidad */}
      <div className="modal" role="dialog" aria-modal="true">
        
        {/* Nuevo Header con botón de cierre */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
          <h2 className="modal-title" style={{ margin: 0, fontSize: "1.25rem" }}>{title}</h2>
          <button 
            onClick={onClose} 
            style={{ background: "transparent", border: "none", cursor: "pointer", fontSize: "1.2rem" }}
            aria-label="Cerrar modal"
          >
            ✕
          </button>
        </div>

        <div className="modal-body">
          {children}
        </div>

        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  );
}