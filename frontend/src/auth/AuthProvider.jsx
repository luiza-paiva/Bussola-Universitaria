import { useState } from "react";
import { AuthContext } from "./contexto";

const CHAVE = "bussola_usuario";

function lerSalvo() {
  try {
    return JSON.parse(localStorage.getItem(CHAVE));
  } catch {
    return null;
  }
}

function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(lerSalvo);

  function salvar(u) {
    setUsuario(u);
    if (u) localStorage.setItem(CHAVE, JSON.stringify(u));
    else localStorage.removeItem(CHAVE);
  }

  function entrarAnonimo() {
    salvar({ nome: "Visitante", papel: "anonimo" });
  }

  // PROVISÓRIO: depois isso vira uma chamada à API
  function entrar(login, senha) {
    if (!login || !senha) return false;
    if (login === "admin" && senha === "admin123") {
      salvar({ nome: "Coordenação", papel: "admin" });
    } else {
      salvar({ nome: login, papel: "aluno" });
    }
    return true;
  }

  function sair() {
    salvar(null);
  }

  return (
    <AuthContext.Provider value={{ usuario, entrar, entrarAnonimo, sair }}>
      {children}
    </AuthContext.Provider>
  );
}

export default AuthProvider;