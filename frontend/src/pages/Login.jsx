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

  function enviar(e) {
    e.preventDefault();
    if (entrar(login, senha)) navigate("/");
    else setErro("Preencha login e senha.");
  }

  function visitante() {
    entrarAnonimo();
    navigate("/");
  }

  return (
    <section className="login">
      <div className="caixaLogin">
        <h2>Entrar</h2>
        <form onSubmit={enviar}>
          <input
            placeholder="Matrícula ou usuário"
            value={login}
            onChange={(e) => setLogin(e.target.value)}
          />
          <input
            type="password"
            placeholder="Senha"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
          />
          {erro && <p className="erro">{erro}</p>}
          <button type="submit">Entrar</button>
        </form>
        <button type="button" className="secundario" onClick={visitante}>
          Entrar como anônimo
        </button>
      </div>
    </section>
  );
}

export default Login;