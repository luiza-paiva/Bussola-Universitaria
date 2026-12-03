import { useState } from "react";
import "../styles/Carrossel.css";
import "../styles/Noticias.css";
import clipeIcon from "../assets/clipeDePapel.png";
import noticiasData from "../data/noticias.json";

const imagensCarrossel = [
  "https://placehold.co/1200x340/003785/ffffff?text=Banner+1+-+Bussola+Universitaria",
  "https://placehold.co/1200x340/1465BB/ffffff?text=Banner+2+-+Editais+e+Pesquisa",
  "https://placehold.co/1200x340/2196F3/ffffff?text=Banner+3+-+Semana+Academica",
];

function Noticias() {
  const [slideAtual, setSlideAtual] = useState(0);

  function voltarSlide() {
    setSlideAtual((prev) => (prev === 0 ? imagensCarrossel.length - 1 : prev - 1));
  }

  function avancarSlide() {
    setSlideAtual((prev) => (prev === imagensCarrossel.length - 1 ? 0 : prev + 1));
  }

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

      <div className="noticias">
        {noticiasData.map((noticia) => (
          <div key={noticia.id} className="cardNoticia">
            <h3>{noticia.titulo}</h3>
            <p>{noticia.resumo}</p>
            <div className="rodapeNoticia">
              <strong>Ler mais</strong>
              {noticia.temAnexo && (
                <button type="button" className="botaoArquivo">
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