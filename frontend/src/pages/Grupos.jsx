import { useEffect, useState } from "react";
import { apiGet } from "../services/api";
import "../styles/Grupos.css";

function Grupos({ busca = "" }) {
  const [areaSelecionada, setAreaSelecionada] = useState("todas");
  const [grupos, setGrupos] = useState([]);
  const [usuariosMap, setUsuariosMap] = useState({});
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    let ativo = true;

    async function carregarDados() {
      try {
        setCarregando(true);
        setErro("");
        const query =
          areaSelecionada && areaSelecionada !== "todas"
            ? `?area=${encodeURIComponent(areaSelecionada)}`
            : "";

        const [dadosGrupos, dadosUsuarios] = await Promise.all([
          apiGet(`/grupos${query}`),
          apiGet("/usuarios").catch(() => []),
        ]);

        if (ativo) {
          setGrupos(Array.isArray(dadosGrupos) ? dadosGrupos : []);
          const mapa = {};
          if (Array.isArray(dadosUsuarios)) {
            dadosUsuarios.forEach((u) => {
              mapa[u.id] = u.nome;
            });
          }
          setUsuariosMap(mapa);
        }
      } catch (err) {
        if (ativo) {
          setErro(err.message || "Não foi possível carregar os grupos de pesquisa.");
        }
      } finally {
        if (ativo) {
          setCarregando(false);
        }
      }
    }

    carregarDados();
    return () => {
      ativo = false;
    };
  }, [areaSelecionada]);

  const termo = busca.trim().toLowerCase();
  const gruposFiltrados = termo
    ? grupos.filter((g) => {
        const nomeCoord =
          g.coordenador || usuariosMap[g.coordenador_id] || "";
        return (
          (g.nome || "").toLowerCase().includes(termo) ||
          (g.sigla || "").toLowerCase().includes(termo) ||
          (g.area_label || "").toLowerCase().includes(termo) ||
          (g.descricao || "").toLowerCase().includes(termo) ||
          (g.status_vagas || "").toLowerCase().includes(termo) ||
          nomeCoord.toLowerCase().includes(termo)
        );
      })
    : grupos;

  return (
    <section className="paginaGrupos">
      <h2>Grupos</h2>

      <div className="filtroArea">
        <label htmlFor="area">Área de pesquisa</label>
        <select
          name="area"
          id="area"
          value={areaSelecionada}
          onChange={(e) => setAreaSelecionada(e.target.value)}
        >
          <option value="todas">Todas as áreas</option>
          <option value="sd">Sistemas Distribuídos</option>
          <option value="es">Engenharia de Software</option>
          <option value="iot">Internet of Things</option>
          <option value="ia">Inteligência Artificial</option>
          <option value="dados">Ciência de Dados</option>
        </select>
      </div>

      {carregando && <p>Carregando grupos...</p>}
      {erro && <p role="alert">{erro}</p>}

      {!carregando && !erro && gruposFiltrados.length === 0 && (
        <p>
          {termo
            ? `Nenhum grupo encontrado para "${busca}".`
            : "Nenhum grupo encontrado para esta área."}
        </p>
      )}

      <div className="grupos">
        {gruposFiltrados.map((grupo) => {
          const nomeCoordenador =
            grupo.coordenador ||
            usuariosMap[grupo.coordenador_id] ||
            (grupo.coordenador_id ? `ID ${grupo.coordenador_id}` : "Não informado");

          return (
            <div key={grupo.id} className="cardGrupo">
              <div className="cabecalhoGrupo">
                <div>
                  <h3>
                    {grupo.nome} ({grupo.sigla})
                  </h3>
                  <span className="tagArea">{grupo.area_label}</span>
                </div>
                <span className="statusVagas">{grupo.status_vagas}</span>
              </div>

              <p className="coordenador">
                <strong>Coordenação:</strong> {nomeCoordenador}
              </p>

              <p className="descricaoGrupo">{grupo.descricao}</p>

              <div className="rodapeGrupo">
                <span>{grupo.contato_email}</span>
                {grupo.lattes_url && (
                  <a href={grupo.lattes_url} target="_blank" rel="noreferrer">
                    Currículo Lattes
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default Grupos;