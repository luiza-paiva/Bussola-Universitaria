import { useState } from "react";
import "../styles/Grupos.css";
import gruposData from "../data/grupos.json";

function Grupos() {
  const [areaSelecionada, setAreaSelecionada] = useState("todas");

  const gruposFiltrados =
    areaSelecionada === "todas"
      ? gruposData
      : gruposData.filter((grupo) => grupo.area === areaSelecionada);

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
          <option value="iot">Internet of Things</option>
          <option value="ia">Inteligência Artificial</option>
          <option value="dados">Ciência de Dados</option>
        </select>
      </div>

      <div className="grupos">
        {gruposFiltrados.map((grupo) => (
          <div key={grupo.id} className="cardGrupo">
            <div className="cabecalhoGrupo">
              <div>
                <h3>
                  {grupo.nome} ({grupo.sigla})
                </h3>
                <span className="tagArea">{grupo.areaLabel}</span>
              </div>
              <span className="statusVagas">{grupo.vagas}</span>
            </div>

            <p className="coordenador">
              <strong>Coordenação:</strong> {grupo.coordenador}
            </p>

            <p className="descricaoGrupo">{grupo.descricao}</p>

            <div className="rodapeGrupo">
              <span>{grupo.contato}</span>
              <a href={grupo.lattes} target="_blank" rel="noreferrer">
                Currículo Lattes
              </a>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default Grupos;