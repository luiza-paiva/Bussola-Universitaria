import { useEffect, useState } from "react";
import { apiGet } from "../services/api";
import "../styles/Docentes.css";
import fotoUser from "../assets/usuario.png";

function Docentes() {
  const [docentes, setDocentes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    let ativo = true;

    async function carregarDocentes() {
      try {
        setCarregando(true);
        setErro("");
        const dados = await apiGet("/usuarios");
        if (ativo) {
          const lista = Array.isArray(dados) ? dados : [];
          const filtrados = lista.filter(
            (u) => u.perfil === "docente" || u.perfil === "coordenador"
          );
          setDocentes(filtrados.length > 0 ? filtrados : lista);
        }
      } catch (err) {
        if (ativo) {
          setErro(err.message || "Não foi possível carregar os docentes.");
        }
      } finally {
        if (ativo) {
          setCarregando(false);
        }
      }
    }

    carregarDocentes();
    return () => {
      ativo = false;
    };
  }, []);

  return (
    <section>
      <h2>Docentes</h2>

      {carregando && <p>Carregando docentes...</p>}
      {erro && <p role="alert">{erro}</p>}

      {!carregando && !erro && docentes.length === 0 && (
        <p>Nenhum docente cadastrado no momento.</p>
      )}

      <div className="docentes">
        {docentes.map((docente) => (
          <div key={docente.id} className="cardDocente">
            <div className="cabecalhoDocente">
              <img src={fotoUser} alt={`Foto de ${docente.nome}`} />
              <h3>{docente.nome}</h3>
            </div>
            <p>{docente.bio || "Sem biografia cadastrada."}</p>
            {docente.lattes_url && (
              <a href={docente.lattes_url} target="_blank" rel="noreferrer">
                Lattes
              </a>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

export default Docentes;