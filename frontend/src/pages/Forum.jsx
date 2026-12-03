import { useEffect, useState } from "react";
import { apiGet, apiPost } from "../services/api";
import { useAuth } from "../auth/contexto";
import "../styles/Forum.css";

function Forum() {
  const { usuario } = useAuth();
  const [topicos, setTopicos] = useState([]);
  const [autorPadraoId, setAutorPadraoId] = useState(1);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [respostasTexto, setRespostasTexto] = useState({});

  async function carregarDados() {
    try {
      setCarregando(true);
      setErro("");
      const [dadosTopicos, dadosUsuarios] = await Promise.all([
        apiGet("/forum/topicos"),
        apiGet("/usuarios").catch(() => []),
      ]);
      setTopicos(Array.isArray(dadosTopicos) ? dadosTopicos : []);
      if (Array.isArray(dadosUsuarios) && dadosUsuarios.length > 0) {
        setAutorPadraoId(dadosUsuarios[0].id);
      }
    } catch (err) {
      setErro(err.message || "Erro ao carregar o fórum.");
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarDados();
  }, []);

  const autorIdAtual =
    usuario && typeof usuario.id === "number" ? usuario.id : autorPadraoId;

  async function handleCriarTopico(e) {
    e.preventDefault();
    try {
      setEnviando(true);
      setErro("");
      await apiPost("/forum/topicos", {
        titulo,
        descricao,
        autor_id: autorIdAtual,
      });
      setTitulo("");
      setDescricao("");
      await carregarDados();
    } catch (err) {
      setErro(err.message || "Não foi possível publicar o tópico.");
    } finally {
      setEnviando(false);
    }
  }

  async function handleResponder(e, topicoId) {
    e.preventDefault();
    const texto = (respostasTexto[topicoId] || "").trim();
    if (!texto) return;

    try {
      setErro("");
      await apiPost(`/forum/topicos/${topicoId}/respostas`, {
        conteudo: texto,
        autor_id: autorIdAtual,
      });
      setRespostasTexto((prev) => ({ ...prev, [topicoId]: "" }));
      await carregarDados();
    } catch (err) {
      setErro(err.message || "Não foi possível enviar a resposta.");
    }
  }

  return (
    <section className="paginaForum">
      <h2>Fórum de Dúvidas</h2>

      {erro && (
        <p className="msgErro" role="alert">
          {erro}
        </p>
      )}

      <div className="cardForum">
        <h3>Publicar nova dúvida</h3>
        <form className="formForum" onSubmit={handleCriarTopico}>
          <div className="campoForum">
            <label htmlFor="tituloTopico">Título</label>
            <input
              id="tituloTopico"
              type="text"
              placeholder="Ex.: Como solicitar aproveitamento de disciplina?"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              required
            />
          </div>
          <div className="campoForum">
            <label htmlFor="descricaoTopico">Descrição</label>
            <textarea
              id="descricaoTopico"
              placeholder="Detalhe sua dúvida..."
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="botaoForum" disabled={enviando}>
            {enviando ? "Publicando..." : "Publicar tópico"}
          </button>
        </form>
      </div>

      {carregando && <p>Carregando tópicos...</p>}

      {!carregando && topicos.length === 0 && (
        <p>Nenhum tópico publicado ainda. Seja o primeiro a perguntar!</p>
      )}

      {topicos.map((topico) => (
        <article key={topico.id} className="cardForum">
          <h3>{topico.titulo}</h3>
          <p>{topico.descricao}</p>

          <div className="listaRespostas">
            <h4>
              Respostas ({topico.respostas ? topico.respostas.length : 0})
            </h4>
            {topico.respostas && topico.respostas.length > 0 ? (
              topico.respostas.map((resp) => (
                <p key={resp.id} className="itemResposta">
                  {resp.conteudo}
                </p>
              ))
            ) : (
              <p>Nenhuma resposta ainda.</p>
            )}

            <form
              className="formResposta"
              onSubmit={(e) => handleResponder(e, topico.id)}
            >
              <input
                type="text"
                placeholder="Escreva uma resposta..."
                value={respostasTexto[topico.id] || ""}
                onChange={(e) =>
                  setRespostasTexto((prev) => ({
                    ...prev,
                    [topico.id]: e.target.value,
                  }))
                }
              />
              <button type="submit" className="botaoForum">
                Responder
              </button>
            </form>
          </div>
        </article>
      ))}
    </section>
  );
}

export default Forum;