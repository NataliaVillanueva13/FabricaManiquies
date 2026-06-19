import { Routes, Route } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import Colores from "./pages/Colores";
import Materiales from "./pages/Materiales";
import Modelos from "./pages/Modelos";
import Maniquies from "./pages/Maniquies";
import Piezas from "./pages/Piezas";

export default function App() {
  return (
    <div className="layout">
      {/* Topbar */}
      <header className="topbar">
        <span className="topbar-brand">
          Fábrica de Maniquíes
          <span>Sistema de gestión</span>
        </span>
      </header>

      {/* Sidebar */}
      <Sidebar />

      {/* Main */}
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/maniquies" element={<Maniquies />} />
          <Route path="/modelos" element={<Modelos />} />
          <Route path="/colores" element={<Colores />} />
          <Route path="/materiales" element={<Materiales />} />
          <Route path="/piezas" element={<Piezas />} />
        </Routes>
      </main>
    </div>
  );
}