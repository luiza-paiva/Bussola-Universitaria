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
import Perfil from "./pages/Perfil";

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
              <Link to="/perfil" title="Acessar meu perfil">
                {usuario.nome}
              </Link>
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
          <Route path="/perfil" element={<Perfil />} />
          <Route
            path="/admin"
            element={
              usuario?.papel === "admin" ? <Admin /> : <Navigate to="/login" />
            }
          />
        </Routes>
      </main>

      <footer className="footerInstitucional">
        <div className="footerConteudo">
          <div className="footerColuna">
            <h4>Bússola Universitária</h4>
            <p>
              Portal acadêmico de apoio aos discentes e docentes do curso de
              Bacharelado em Sistemas de Informação.
            </p>
            <p className="footerSubtexto">
              UFPI - Campus Senador Helvídio Nunes de Barros (CSHNB)
            </p>
          </div>

          <div className="footerColuna">
            <h4>Navegação Rápida</h4>
            <ul className="footerLinks">
              <li><Link to="/">Notícias e Editais</Link></li>
              <li><Link to="/docentes">Corpo Docente</Link></li>
              <li><Link to="/grupos">Grupos de Pesquisa</Link></li>
              <li><Link to="/forum">Fórum Acadêmico</Link></li>
              <li><Link to="/faq">Dúvidas Comuns (FAQ)</Link></li>
            </ul>
          </div>

          <div className="footerColuna">
            <h4>Coordenação e Contato</h4>
            <p>Coordenação de Sistemas de Informação</p>
            <p>E-mail: coordenacao@ufpi.edu.br</p>
            <p>Atendimento: Segunda a Sexta, 08h às 12h e 14h às 18h</p>
            <p>Rua Cícero Duarte, nº 905 - Junco, Picos - PI</p>
          </div>
        </div>

        <div className="footerBase">
          <p>
            © 2026 Bússola Universitária • Universidade Federal do Piauí (UFPI - CSHNB)
          </p>
        </div>
      </footer>
    </>
  );
}

export default App;