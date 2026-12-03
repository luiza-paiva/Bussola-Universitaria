import { useState } from "react";
import { AuthContext } from "./contexto";
import { apiGet, apiPost } from "../services/api";

const STORAGE_KEY = "bussola_usuario";

function carregarUsuarioSalvo() {
  try {
    const salvo = localStorage.getItem(STORAGE_KEY);
    return salvo ? JSON.parse(salvo) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(carregarUsuarioSalvo);

  function salvarSessao(dadosUsuario) {
    setUsuario(dadosUsuario);
    if (dadosUsuario) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(dadosUsuario));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }

  async function entrar(email, senha) {
    const emailLimpo = (email || "").trim();
    const senhaLimpa = (senha || "").trim();
    if (!emailLimpo || !senhaLimpa) {
      throw new Error("Preencha e-mail e senha.");
    }

    const dados = await apiPost("/login", {
      email: emailLimpo,
      senha: senhaLimpa,
    });

    const isAdmin =
      dados.perfil === "admin" || dados.perfil === "coordenador";

    const sessao = {
      id: dados.id,
      nome: dados.nome,
      email: dados.email,
      perfil: dados.perfil,
      papel: isAdmin ? "admin" : "discente",
      anonimo: false,
    };

    salvarSessao(sessao);
    return sessao;
  }

  async function entrarAnonimo() {
    let autorId = 1;
    try {
      const lista = await apiGet("/usuarios");
      if (Array.isArray(lista) && lista.length > 0) {
        const discente = lista.find((u) => u.perfil === "discente");
        autorId = discente ? discente.id : lista[0].id;
      }
    } catch {
      // Mantém fallback id 1 se a API falhar temporariamente
    }

    const sessaoAnonima = {
      id: autorId,
      nome: "Visitante Anônimo",
      email: null,
      perfil: "anonimo",
      papel: "anonimo",
      anonimo: true,
    };

    salvarSessao(sessaoAnonima);
    return sessaoAnonima;
  }

  function sair() {
    salvarSessao(null);
  }

  return (
    <AuthContext.Provider value={{ usuario, entrar, entrarAnonimo, sair }}>
      {children}
    </AuthContext.Provider>
  );
}

export default AuthProvider;