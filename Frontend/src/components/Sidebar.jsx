
import { NavLink } from "react-router-dom";
import {
  IconDashboard,
  IconPalette,
  IconCube,
  IconUser,
  IconManiqui,
} from "./Icons";


const IconPuzzle = ({ size = 15 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="nav-icon">
    <path d="M19.439 7.85c-.049.322-.059.648-.029.975.112 1.234 1.169 2.169 2.404 2.169h.059a2.25 2.25 0 0 1 0 4.5h-.059c-1.235 0-2.292.935-2.404 2.169a2.6 2.6 0 0 0 .029.975c.29 1.543-1.046 2.879-2.589 2.589-.327-.03-.653-.02-.975.029-1.234.112-2.169 1.169-2.169 2.404v.059a2.25 2.25 0 0 1-4.5 0v-.059c0-1.235-.935-2.292-2.169-2.404a2.6 2.6 0 0 0-.975-.029c-1.543.29-2.879-1.046-2.589-2.589.03-.327.02-.653-.029-.975C3.12 16.48 2.185 15.423 2.185 14.188v-.059a2.25 2.25 0 0 1 0-4.5v.059c0 1.235.935 2.292 2.169 2.404.322.049.648.059.975.029 1.543-.29 2.879 1.046 2.589 2.589-.03.327-.02.653.029.975 1.234-.112 2.169-1.169 2.169-2.404v-.059a2.25 2.25 0 0 1 4.5 0v.059c0 1.235.935 2.292 2.169 2.404.327.03.653.02.975-.029 1.543-.29 2.879 1.046 2.589 2.589Z"/>
  </svg>
);

// Agrupamos los links lógicamente para generar las etiquetas (labels) del menú
const menuGroups = [
  {
    label: "General",
    items: [
      { to: "/", label: "Dashboard", icon: IconDashboard, end: true },
    ]
  },
  {
    label: "Producción",
    items: [
      { to: "/piezas", label: "Piezas en Stock", icon: IconPuzzle },
      { to: "/maniquies", label: "Maniquíes", icon: IconManiqui },
    ]
  },
  {
    label: "Catálogos base",
    items: [
      { to: "/modelos", label: "Modelos", icon: IconUser },
      { to: "/colores", label: "Colores", icon: IconPalette },
      { to: "/materiales", label: "Materiales", icon: IconCube },
    ]
  }
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      {menuGroups.map((group, index) => (
        <div className="sidebar-section" key={index} style={{ marginBottom: 20 }}>
          <p className="sidebar-label">{group.label}</p>
          {group.items.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
            >
              <Icon size={15} />
              {label}
            </NavLink>
          ))}
        </div>
      ))}
    </aside>
  );
}