import { useEffect, useState } from "react";
import { apiGet } from "../services/api";
import "../styles/Faq.css";

const DUVIDAS_INSTITUTIONAIS = [
  {
    id: "inst-bolsas",
    titulo: "Bolsas",
    resposta:
      "Os editais de bolsas acadêmicas (PIBIC, PIBITI, Monitoria e Extensão) são divulgados na aba Notícias. Para concorrer, acesse a aba Grupos de Pesquisa ou Docentes, verifique os professores com vagas abertas e entre em contato pelo e-mail institucional informado no card.",
  },
  {
    id: "inst-ej",
    titulo: "Empresa Júnior",
    resposta:
      "A Empresa Júnior do curso proporciona vivência prática em desenvolvimento de software, gestão de projetos e atendimento a clientes reais sob orientação docente. Os processos seletivos ocorrem semestralmente e são divulgados nos murais e na página de Notícias.",
  },
  {
    id: "inst-ca",
    titulo: "Centro Acadêmico",
    resposta:
      "O Centro Acadêmico representa os discentes de Sistemas de Informação junto à coordenação e aos colegiados do CSHNB/UFPI, além de organizar eventos de integração, recepção de calouros e a Semana Acadêmica.",
  },
  {
    id: "inst-pos",
    titulo: "Pós Graduação",
    resposta:
      "Discentes interessados em programas de mestrado e especialização podem consultar as linhas de pesquisa dos docentes efetivos na aba Docentes e participar de projetos de iniciação científica para fortalecer o currículo Lattes.",
  },
  {
    id: "inst-estagio",
    titulo: "Estágio",
    resposta:
      "O estágio obrigatório e o não obrigatório exigem Termo de Compromisso assinado pela empresa concedente, pelo aluno e pela coordenação do curso. O estágio não obrigatório também pode ser aproveitado como atividade complementar mediante entrega da declaração de carga horária.",
  },
];

function SetaBaixo({ aberta }) {
  return (
    <svg
      className={`setaAccordion ${aberta ? "aberta" : ""}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

function Faq({ busca = "" }) {
  const [abertos, setAbertos] = useState({});
  const [topicosRespondidos, setTopicosRespondidos] = useState([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    let ativo = true;

    async function carregarDuvidasComunidade() {
      try {
        setCarregando(true);
        const dados = await apiGet("/forum/topicos");
        if (ativo && Array.isArray(dados)) {
          const comResposta = dados.filter(
            (t) => Array.isArray(t.respostas) && t.respostas.length > 0
          );
          setTopicosRespondidos(comResposta);
        }
      } catch {
        if (ativo) setTopicosRespondidos([]);
      } finally {
        if (ativo) setCarregando(false);
      }
    }

    carregarDuvidasComunidade();
    return () => {
      ativo = false;
    };
  }, []);

  function alternarItem(id) {
    setAbertos((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  }

  const termo = busca.trim().toLowerCase();

  const institucionaisFiltradas = termo
    ? DUVIDAS_INSTITUTIONAIS.filter(
        (item) =>
          item.titulo.toLowerCase().includes(termo) ||
          item.resposta.toLowerCase().includes(termo)
      )
    : DUVIDAS_INSTITUTIONAIS;

  const comunidadeFiltradas = termo
    ? topicosRespondidos.filter((t) => {
        const noTitulo = (t.titulo || "").toLowerCase().includes(termo);
        const naDesc = (t.descricao || "").toLowerCase().includes(termo);
        const nasResp = (t.respostas || []).some((r) =>
          (r.conteudo || "").toLowerCase().includes(termo)
        );
        return noTitulo || naDesc || nasResp;
      })
    : topicosRespondidos;

  return (
    <section className="faqContainer">
      <h2 className="tituloFaq">Dúvidas Comuns</h2>

      <div className="listaAccordion">
        {institucionaisFiltradas.map((item) => {
          const estaAberto = Boolean(abertos[item.id]);
          return (
            <div key={item.id} className="itemAccordion">
              <button
                type="button"
                className="botaoAccordion"
                onClick={() => alternarItem(item.id)}
                aria-expanded={estaAberto}
              >
                <span>{item.titulo}</span>
                <SetaBaixo aberta={estaAberto} />
              </button>

              <div className={`painelAccordion ${estaAberto ? "aberto" : ""}`}>
                <div className="painelAccordionInterno">
                  <div className="conteudoAccordion">
                    <p>{item.resposta}</p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {!carregando && comunidadeFiltradas.length > 0 && (
        <>
          <h3 className="subtituloFaq">Dúvidas da Comunidade Respondidas</h3>
          <div className="listaAccordion">
            {comunidadeFiltradas.map((topico) => {
              const chave = `forum-${topico.id}`;
              const estaAberto = Boolean(abertos[chave]);
              return (
                <div key={chave} className="itemAccordion">
                  <button
                    type="button"
                    className="botaoAccordion"
                    onClick={() => alternarItem(chave)}
                    aria-expanded={estaAberto}
                  >
                    <span>{topico.titulo}</span>
                    <SetaBaixo aberta={estaAberto} />
                  </button>

                  <div
                    className={`painelAccordion ${estaAberto ? "aberto" : ""}`}
                  >
                    <div className="painelAccordionInterno">
                      <div className="conteudoAccordion">
                        <p className="perguntaOriginalFaq">{topico.descricao}</p>
                        {topico.respostas.map((resp) => (
                          <div key={resp.id} className="respostaFaqBox">
                            <strong className="respostaFaqAutor">
                              {resp.autor_nome}
                            </strong>
                            <p>{resp.conteudo}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {termo &&
        institucionaisFiltradas.length === 0 &&
        comunidadeFiltradas.length === 0 && (
          <p>Nenhuma dúvida encontrada para "{busca}".</p>
        )}
    </section>
  );
}

export default Faq;