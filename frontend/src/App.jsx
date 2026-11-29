import { useState } from "react";
import { Link, Routes, Route } from "react-router-dom";
import Noticias from "./pages/Noticias";
import Discentes from "./pages/Discentes";
import Grupos from "./pages/Grupos";
import Grade from "./pages/Grade";
import Faq from "./pages/Faq";

function App() {
  const [busca, setBusca] = useState("");

  return (
    <>
      <header>
        <nav>
          <Link to="/">Notícias</Link>
          <Link to="/discentes">Discentes</Link>
          <Link to="/grupos">Grupos de Pesquisa</Link>
          <Link to="/grade">Grade</Link>
          <Link to="/faq">Dúvidas</Link>
        </nav>

        <form className="busca" onSubmit={(e) => e.preventDefault()}>
          <input
            type="search"
            placeholder="Pesquisar..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </form>
      </header>

      {/* <main>
        <Routes>
          <Route path="/" element={<Noticias />} />
          <Route path="/discentes" element={<Discentes />} />
          <Route path="/grupos" element={<Grupos />} />
          <Route path="/grade" element={<Grade />} />
          <Route path="/faq" element={<Faq />} />
        </Routes>
      </main>

      <footer>
        <p>UFPI - Campus Senador Helvídio Nunes de Barros</p>
      </footer> */}
    </>
  );
}

export default App;