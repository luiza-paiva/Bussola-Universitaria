import { useEffect, useState } from "react";
import { apiGet } from "../services/api";
import "../styles/Carrossel.css";
import "../styles/Noticias.css";
import clipeIcon from "../assets/clipeDePapel.png";

const imagensCarrossel = [
  "https://placehold.co/1200x340/003785/ffffff?text=Banner+1+-+Bussola+Universitaria",
  "https://placehold.co/1200x340/1465BB/ffffff?text=Banner+2+-+Editais+e+Pesquisa",
  "https://placehold.co/1200x340/2196F3/ffffff?text=Banner+3+-+Semana+Academica",
];

function Noticias({ busca = "" }) {
  const [slideAtual, setSlideAtual] = useState(0);
  const [noticias, setNoticias] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    let ativo = true;

    async function carregarNoticias() {
      try {
        setCarregando(true);
        setErro("");
        const dados = await apiGet("/noticias");
        if (ativo) {
          setNoticias(Array.isArray(dados) ? dados : []);
        }
      } catch (err) {
        if (ativo) {
          setErro(err.message || "Não foi possível carregar as notícias.");
        }
      } finally {
        if (ativo) {
          setCarregando(false);
        }
      }
    }

    carregarNoticias();
    return () => {
      ativo = false;
    };
  }, []);

  function voltarSlide() {
    setSlideAtual((prev) => (prev === 0 ? imagensCarrossel.length - 1 : prev - 1));
  }

  function avancarSlide() {
    setSlideAtual((prev) => (prev === imagensCarrossel.length - 1 ? 0 : prev + 1));
  }

  const termo = busca.trim().toLowerCase();
  const noticiasFiltradas = termo
    ? noticias.filter((n) => {
        const noTitulo = (n.titulo || "").toLowerCase().includes(termo);
        const noResumo = (n.resumo || "").toLowerCase().includes(termo);
        const noConteudo = (n.conteudo_completo || "")
          .toLowerCase()
          .includes(termo);
        return noTitulo || noResumo || noConteudo;
      })
    : noticias;

  return (
    <section className="paginaNoticias">
      <h1>Bem-vindo ao Bússola Universitária</h1>

      <div className="carrossel">
        <div className="slides">
          {imagensCarrossel.map((src, index) => (
            <img
              key={index}
              src={src}
              alt={`Destaque ${index + 1}`}
              className={index === slideAtual ? "ativo" : ""}
            />
          ))}
        </div>

        <button type="button" className="esquerda" onClick={voltarSlide} aria-label="Anterior">
          &#10094;
        </button>
        <button type="button" className="direita" onClick={avancarSlide} aria-label="Próximo">
          &#10095;
        </button>
      </div>

      <h2>Notícias</h2>

      {carregando && <p>Carregando notícias...</p>}
      {erro && <p role="alert">{erro}</p>}

      {!carregando && !erro && noticiasFiltradas.length === 0 && (
        <p>
          {termo
            ? `Nenhuma notícia encontrada para "${busca}".`
            : "Nenhuma notícia publicada no momento."}
        </p>
      )}

      <div className="noticias">
        {noticiasFiltradas.map((noticia) => (
          <div key={noticia.id} className="cardNoticia">
            <h3>{noticia.titulo}</h3>
            <p>{noticia.resumo}</p>
            <div className="rodapeNoticia">
              <strong>Ler mais</strong>
              {noticia.tem_anexo && (
                <button
                  type="button"
                  className="botaoArquivo"
                  onClick={() => noticia.anexo_url && window.open(noticia.anexo_url, "_blank")}
                >
                  <img src={clipeIcon} alt="Anexo" />
                  Anexo
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default Noticias;