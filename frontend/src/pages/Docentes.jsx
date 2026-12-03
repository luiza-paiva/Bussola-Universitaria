import "../styles/docentes.css";
import fotoUser from "../assets/usuario.png";
import docentesData from "../data/docentes.json";

function Docentes() {
  return (
    <section>
      <h2>Docentes</h2>
      <div className="docentes">
        {docentesData.map((docente) => (
          <div key={docente.id} className="cardDocente">
            <div className="cabecalhoDocente">
              <img src={fotoUser} alt={`Foto de ${docente.nome}`} />
              <h3>{docente.nome}</h3>
            </div>
            <p>{docente.bio}</p>
            <a href={docente.lattes} target="_blank" rel="noreferrer">
              Lattes
            </a>
          </div>
        ))}
      </div>
    </section>
  );
}

export default Docentes;