import { createContext, useContext, useReducer, useEffect } from "react";

const StoreContext = createContext(null);

const initialState = {
  colores: [],
  materiales: [],
  modelos: [],
  maniquies: [],
  piezas: []
};

function reducer(state, action) {
  switch (action.type) {
    case "SET_ALL_DATA":
      return { ...state, ...action.payload };

  
    case "ADD_COLOR":
      return { ...state, colores: [...state.colores, action.payload] };
    case "UPDATE_COLOR":
      return {
        ...state,
        colores: state.colores.map((c) =>
          c.id_color === action.payload.id ? { ...c, ...action.payload.data } : c
        ),
      };
    case "DELETE_COLOR":
      return { ...state, colores: state.colores.filter((c) => c.id_color !== action.payload) };

    
    case "ADD_MATERIAL":
      return { ...state, materiales: [...state.materiales, action.payload] };
    case "UPDATE_MATERIAL":
      return {
        ...state,
        materiales: state.materiales.map((m) =>
          m.id_material === action.payload.id ? { ...m, ...action.payload.data } : m
        ),
      };
    case "DELETE_MATERIAL":
      return { ...state, materiales: state.materiales.filter((m) => m.id_material !== action.payload) };

    case "ADD_MODELO":
      return { ...state, modelos: [...state.modelos, action.payload] };
    case "UPDATE_MODELO":
      return {
        ...state,
        modelos: state.modelos.map((m) =>
          m.id_modelo === action.payload.id ? { ...m, ...action.payload.data } : m
        ),
      };
    case "DELETE_MODELO":
      return { ...state, modelos: state.modelos.filter((m) => m.id_modelo !== action.payload) };
    
    case "ADD_PIEZA":
      return { ...state, piezas: [...state.piezas, action.payload] };
    case "UPDATE_PIEZA":
      return {
        ...state,
        piezas: state.piezas.map((p) =>
          p.id_pieza === action.payload.id ? { ...p, ...action.payload.data } : p
        ),
      };
    case "DELETE_PIEZA":
      return { ...state, piezas: state.piezas.filter((p) => p.id_pieza !== action.payload) };
      
    case "ADD_MANIQUI":
      return { ...state, maniquies: [...state.maniquies, action.payload] };
    case "UPDATE_MANIQUI":
      return {
        ...state,
        maniquies: state.maniquies.map((m) =>
          m.id_maniqui === action.payload.id ? { ...m, ...action.payload.data } : m
        ),
      };
    case "DELETE_MANIQUI":
      return { ...state, maniquies: state.maniquies.filter((m) => m.id_maniqui !== action.payload) };

    default:
      return state;
  }
}

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  // Efecto para buscar los datos reales en tu backend de Node apenas carga la app
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [resColores, resMateriales, resModelos, resPiezas, resManiquies] = await Promise.all([
          fetch("http://localhost:3000/colores"),
          fetch("http://localhost:3000/materiales"),
          fetch("http://localhost:3000/modelos"),
          fetch("http://localhost:3000/piezas"),
          fetch("http://localhost:3000/maniquies"),
        ]);

        const colores = await resColores.json();
        const materiales = await resMateriales.json();
        const modelos = await resModelos.json();
        const piezas = await resPiezas.json();
        const maniquies = await resManiquies.json();

        dispatch({
          type: "SET_ALL_DATA",
          payload: { colores, materiales, modelos, piezas, maniquies },
        });
      } catch (error) {
        console.error("Error al conectar con el backend:", error);
      }
    };

    fetchData();
  }, []);

  return (
    <StoreContext.Provider value={{ state, dispatch }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  return useContext(StoreContext);
}