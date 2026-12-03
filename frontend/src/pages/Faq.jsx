import { useEffect, useState } from "react";
import { apiGet } from "../services/api";
import "../styles/Forum.css";

const faqPadrao = [
  {
    id: "faq-1",
    titulo: "Como participar de um grupo de pesquisa (PIBIC/PIBITI)?",
    descricao:
      "Acesse a aba Grupos, filtre pela sua área de interesse, verifique o status de vagas e entre em contato pelo e-mail do coordenador informado no card.",
  },
  {
    id: "faq-2",
    titulo: "Onde encontro editais e prazos de matrícula ou TCC?",
    descricao:
      "Todos os editais oficiais e comunicados da coordenação são publicados na página inicial em Notícias, com link direto para os anexos.",
  },
  {
    id: "faq-3",
    titulo: "Minha dúvida não está aqui. Como pergunto à coordenação?",
    descricao:
      "Use a aba Fórum para abrir um novo tópico. Coordenadores e colegas respondem diretamente na plataforma.",
  },
];

function Faq({ busca = "" }) {
  const [respondidos, setRespondidos] = useState([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    let ativo = true;

    async function carregarFaq() {
      try {
        setCarregando(true);
        const dados = await apiGet("/forum/topicos");
        if (ativo && Array.isArray(dados)) {
          const comResposta = dados.filter(
            (t) => t.respostas && t.respostas.length > 0
          );
          setRespondidos(comResposta);
        }
      } catch {
        // Mantém as perguntas padrão se a API estiver indisponível
      } finally {
        if (ativo) setCarregando(false);
      }
    }

    carregarFaq();
    return () => {
      ativo = false;
    };
  }, []);

  const termo = busca.trim().toLowerCase();

  const faqFiltrado = termo
    ? faqPadrao.filter(
        (item) =>
          item.titulo.toLowerCase().includes(termo) ||
          item.descricao.toLowerCase().includes(termo)
      )
    : faqPadrao;

  const respondidosFiltrados = termo
    ? respondidos.filter((t) => {
        const noTitulo = (t.titulo || "").toLowerCase().includes(termo);
        const naDesc = (t.descricao || "").toLowerCase().includes(termo);
        const nasRespostas = (t.respostas || []).some((r) =>
          (r.conteudo || "").toLowerCase().includes(termo)
        );
        return noTitulo || naDesc || nasRespostas;
      })
    : respondidos;

  return (
    <section className="paginaForum">
      <h2>Dúvidas Frequentes (FAQ)</h2>

      {termo &&
        faqFiltrado.length === 0 &&
        respondidosFiltrados.length === 0 && (
          <p>Nenhuma dúvida encontrada para "{busca}".</p>
        )}

      {faqFiltrado.map((item) => (
        <article key={item.id} className="cardForum">
          <h3>{item.titulo}</h3>
          <p>{item.descricao}</p>
        </article>
      ))}

      {!carregando && respondidosFiltrados.length > 0 && (
        <>
          <h3>Dúvidas da Comunidade já Respondidas</h3>
          {respondidosFiltrados.map((topico) => (
            <article key={topico.id} className="cardForum">
              <h3>{topico.titulo}</h3>
              <p>{topico.descricao}</p>
              <div className="listaRespostas">
                <h4>Respostas</h4>
                {topico.respostas.map((resp) => (
                  <p key={resp.id} className="itemResposta">
                    {resp.conteudo}
                  </p>
                ))}
              </div>
            </article>
          ))}
        </>
      )}
    </section>
  );
}

export default Faq;