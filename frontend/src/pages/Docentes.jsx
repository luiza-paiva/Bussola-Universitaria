import { useEffect, useState } from "react";
import { apiGet } from "../services/api";
import "../styles/Docentes.css";
import fotoUser from "../assets/usuario.png";

function Docentes({ busca = "" }) {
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

  const termo = busca.trim().toLowerCase();
  const docentesFiltrados = termo
    ? docentes.filter((d) => {
        const noNome = (d.nome || "").toLowerCase().includes(termo);
        const naBio = (d.bio || "").toLowerCase().includes(termo);
        const noEmail = (d.email || "").toLowerCase().includes(termo);
        return noNome || naBio || noEmail;
      })
    : docentes;

  return (
    <section>
      <h2>Docentes</h2>

      {carregando && <p>Carregando docentes...</p>}
      {erro && <p role="alert">{erro}</p>}

      {!carregando && !erro && docentesFiltrados.length === 0 && (
        <p>
          {termo
            ? `Nenhum docente encontrado para "${busca}".`
            : "Nenhum docente cadastrado no momento."}
        </p>
      )}

      <div className="docentes">
        {docentesFiltrados.map((docente) => (
          <div key={docente.id} className="cardDocente">
            <div className="cabecalhoDocente">
              <img src={fotoUser} alt={`Foto de ${docente.nome}`} />
              <h3>{docente.nome}</h3>
            </div>
            <p>{docente.bio || "Sem biografia cadastrada."}</p>
            <p>
              <strong>E-mail:</strong> {docente.email}
            </p>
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