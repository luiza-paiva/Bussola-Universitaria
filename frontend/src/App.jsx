import { useState } from "react";
import { Link, Navigate, Routes, Route } from "react-router-dom";
import { useAuth } from "./auth/contexto";
import Noticias from "./pages/Noticias";
import Docentes from "./pages/Docentes";
import Grupos from "./pages/Grupos";
import Forum from "./pages/Forum";
import Faq from "./pages/Faq";
import Login from "./pages/Login";
import Admin from "./pages/Admin";

function App() {
  const [busca, setBusca] = useState("");
  const { usuario, sair } = useAuth();

  return (
    <>
      <header>
        <nav>
          <Link to="/">Notícias</Link>
          <Link to="/docentes">Docentes</Link>
          <Link to="/grupos">Grupos de Pesquisa</Link>
          <Link to="/forum">Forum</Link>
          <Link to="/faq">Dúvidas</Link>
          {usuario?.papel === "admin" && <Link to="/admin">Painel</Link>}
        </nav>

        <div className="lado-direito">
          <form className="busca" onSubmit={(e) => e.preventDefault()}>
            <input
              type="search"
              placeholder="Pesquisar..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </form>

          {usuario ? (
            <div className="usuario">
              <span>{usuario.nome}</span>
              <button type="button" className="sair" onClick={sair}>
                Sair
              </button>
            </div>
          ) : (
            <Link to="/login">Entrar</Link>
          )}
        </div>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<Noticias busca={busca} />} />
          <Route path="/docentes" element={<Docentes busca={busca} />} />
          <Route path="/grupos" element={<Grupos busca={busca} />} />
          <Route path="/forum" element={<Forum busca={busca} />} />
          <Route path="/faq" element={<Faq busca={busca} />} />
          <Route path="/login" element={<Login />} />
          <Route
            path="/admin"
            element={
              usuario?.papel === "admin" ? <Admin /> : <Navigate to="/login" />
            }
          />
        </Routes>
      </main>

      <footer>
        <p>UFPI - Campus Senador Helvídio Nunes de Barros</p>
      </footer>
    </>
  );
}

export default App;