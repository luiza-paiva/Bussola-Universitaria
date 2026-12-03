import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/contexto";
import "../styles/Login.css";

function Login() {
  const { entrar, entrarAnonimo } = useAuth();
  const navigate = useNavigate();
  const [login, setLogin] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function enviar(e) {
    e.preventDefault();
    try {
      setCarregando(true);
      setErro("");
      await entrar(login, senha);
      navigate("/");
    } catch (err) {
      setErro(err.message || "E-mail ou senha inválidos.");
    } finally {
      setCarregando(false);
    }
  }

  async function visitante() {
    try {
      setCarregando(true);
      setErro("");
      await entrarAnonimo();
      navigate("/forum");
    } catch (err) {
      setErro(err.message || "Não foi possível entrar como anônimo.");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <section className="login">
      <div className="caixaLogin">
        <h2>Entrar</h2>
        <form onSubmit={enviar}>
          <input
            type="email"
            placeholder="E-mail institucional"
            value={login}
            onChange={(e) => setLogin(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Senha"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            required
          />
          {erro && <p className="erro">{erro}</p>}
          <button type="submit" disabled={carregando}>
            {carregando ? "Entrando..." : "Entrar"}
          </button>
        </form>
        <button
          type="button"
          className="secundario"
          onClick={visitante}
          disabled={carregando}
        >
          Entrar como anônimo
        </button>
      </div>
    </section>
  );
}

export default Login;