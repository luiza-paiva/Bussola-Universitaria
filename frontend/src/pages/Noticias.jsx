import { useState } from "react";
import "../styles/Carrossel.css";
import "../styles/Noticias.css";
import clipeIcon from "../assets/clipeDePapel.png";

// Troque pelos seus imports de src/assets/ quando tiver as imagens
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
        <div className="cardNoticia">
          <h3>Inscrições abertas para bolsas de Iniciação Científica (PIBIC 2026/2027)</h3>
          <p>
            A Pró-Reitoria de Pesquisa informa que estão abertas até o dia 20 de dezembro as inscrições para submissão de projetos no edital PIBIC. Os interessados devem procurar os orientadores dos grupos de pesquisa cadastrados e anexar o plano de trabalho pelo sistema acadêmico.
          </p>
          <div className="rodapeNoticia">
            <strong>Ler mais</strong>
            <button type="button" className="botaoArquivo">
              <img src={clipeIcon} alt="Anexo" />
              Anexo
            </button>
          </div>
        </div>

        <div className="cardNoticia">
          <h3>Calendário de defesa de TCC e bancas avaliadoras do semestre</h3>
          <p>
            A coordenação divulgou o cronograma oficial das apresentações de Trabalho de Conclusão de Curso. As defesas ocorrerão de forma presencial no auditório principal e os discentes devem enviar a versão final em PDF com 48 horas de antecedência.
          </p>
          <div className="rodapeNoticia">
            <strong>Ler mais</strong>
            <button type="button" className="botaoArquivo">
              <img src={clipeIcon} alt="Anexo" />
              Anexo
            </button>
          </div>
        </div>

        <div className="cardNoticia">
          <h3>Edital de monitoria remunerada e voluntária para disciplinas obrigatórias</h3>
          <p>
            Estão abertas as inscrições para seleção de monitores nas áreas de Algoritmos, Estruturas de Dados e Banco de Dados. Podem participar estudantes regularmente matriculados que já tenham sido aprovados na disciplina pretendida.
          </p>
          <div className="rodapeNoticia">
            <strong>Ler mais</strong>
            <button type="button" className="botaoArquivo">
              <img src={clipeIcon} alt="Anexo" />
              Anexo
            </button>
          </div>
        </div>

        <div className="cardNoticia">
          <h3>Semana Acadêmica de Tecnologia e Inovação abre chamada para minicursos</h3>
          <p>
            Grupos de pesquisa, laboratórios e discentes podem submeter propostas de oficinas práticas e palestras para a programação da próxima Semana Acadêmica. Os participantes terão direito a certificado válido como atividade complementar.
          </p>
          <div className="rodapeNoticia">
            <strong>Ler mais</strong>
            <button type="button" className="botaoArquivo">
              <img src={clipeIcon} alt="Anexo" />
              Anexo
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Noticias;