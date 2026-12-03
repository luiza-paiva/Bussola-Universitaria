import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/contexto";
import { apiGet, apiPost } from "../services/api";
import "../styles/Forum.css";

function IconeUsuario() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
    </svg>
  );
}

function IconeSetaResponder() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="9 14 4 9 9 4" />
      <path d="M20 20v-7a4 4 0 0 0-4-4H4" />
    </svg>
  );
}

function IconeBalaoContador() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    </svg>
  );
}

function Forum({ busca = "" }) {
  const { usuario, entrarAnonimo } = useAuth();

  const [topicos, setTopicos] = useState([]);
  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [anonimo, setAnonimo] = useState(false);

  const [respostasAbertas, setRespostasAbertas] = useState({});
  const [caixaRespostaAberta, setCaixaRespostaAberta] = useState({});
  const [respostasTexto, setRespostasTexto] = useState({});

  const [carregando, setCarregando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");

  async function carregarTopicos() {
    try {
      setCarregando(true);
      setErro("");
      const dados = await apiGet("/forum/topicos");
      const lista = Array.isArray(dados) ? dados : [];
      setTopicos(lista);

      setRespostasAbertas((prev) => {
        if (Object.keys(prev).length > 0) return prev;
        const inicial = {};
        lista.forEach((t) => {
          if (t.respostas && t.respostas.length > 0) {
            inicial[t.id] = true;
          }
        });
        return inicial;
      });
    } catch (err) {
      setErro(err.message || "Não foi possível carregar o fórum.");
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarTopicos();
  }, []);

  const podeResponder = Boolean(usuario && !usuario.anonimo);

  async function handleCriarTopico(e) {
    e.preventDefault();
    if (!usuario) return;

    try {
      setEnviando(true);
      setErro("");

      await apiPost("/forum/topicos", {
        titulo: titulo.trim(),
        descricao: descricao.trim(),
        autor_id: usuario.anonimo ? null : usuario.id,
        anonimo: Boolean(usuario.anonimo || anonimo),
      });

      setTitulo("");
      setDescricao("");
      setAnonimo(false);
      await carregarTopicos();
    } catch (err) {
      setErro(err.message || "Erro ao publicar dúvida.");
    } finally {
      setEnviando(false);
    }
  }

  async function handleResponder(e, topicoId) {
    e.preventDefault();
    if (!podeResponder) return;

    const conteudo = (respostasTexto[topicoId] || "").trim();
    if (!conteudo) return;

    try {
      setErro("");
      await apiPost(`/forum/topicos/${topicoId}/respostas`, {
        conteudo,
        autor_id: usuario.id,
      });

      setRespostasTexto((prev) => ({ ...prev, [topicoId]: "" }));
      setCaixaRespostaAberta((prev) => ({ ...prev, [topicoId]: false }));
      setRespostasAbertas((prev) => ({ ...prev, [topicoId]: true }));
      await carregarTopicos();
    } catch (err) {
      setErro(err.message || "Erro ao enviar resposta.");
    }
  }

  function alternarRespostas(topicoId) {
    setRespostasAbertas((prev) => ({
      ...prev,
      [topicoId]: !prev[topicoId],
    }));
  }

  function abrirCaixaResposta(topicoId) {
    setCaixaRespostaAberta((prev) => ({
      ...prev,
      [topicoId]: !prev[topicoId],
    }));
  }

  const termo = busca.trim().toLowerCase();
  const topicosFiltrados = termo
    ? topicos.filter((t) => {
        const noTitulo = (t.titulo || "").toLowerCase().includes(termo);
        const naDesc = (t.descricao || "").toLowerCase().includes(termo);
        const nasResp = (t.respostas || []).some((r) =>
          (r.conteudo || "").toLowerCase().includes(termo)
        );
        return noTitulo || naDesc || nasResp;
      })
    : topicos;

  return (
    <section className="forumContainer">
      <h2>Fórum</h2>

      {erro && <p role="alert">{erro}</p>}

      {!usuario ? (
        <div className="avisoForum">
          <p>
            Para publicar uma pergunta,{" "}
            <Link to="/login" style={{ color: "#003785", fontWeight: 700 }}>
              faça login
            </Link>{" "}
            ou entre no modo visitante anônimo (somente perguntas).
          </p>
          <button
            type="button"
            className="botaoPrincipalForum"
            onClick={entrarAnonimo}
          >
            Entrar como Anônimo
          </button>
        </div>
      ) : (
        <form className="formTopico" onSubmit={handleCriarTopico}>
          <h3>Nova Pergunta</h3>

          <input
            type="text"
            placeholder="Título resumido da dúvida"
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            required
          />

          <textarea
            placeholder="Escreva sua pergunta aqui..."
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            required
          />

          {!usuario.anonimo && (
            <label className="checkAnonimo">
              <input
                type="checkbox"
                checked={anonimo}
                onChange={(e) => setAnonimo(e.target.checked)}
              />
              Publicar como Anônimo
            </label>
          )}

          <button
            type="submit"
            className="botaoPrincipalForum"
            disabled={enviando}
          >
            {enviando ? "Publicando..." : "Publicar Pergunta"}
          </button>
        </form>
      )}

      {carregando ? (
        <p>Carregando tópicos...</p>
      ) : (
        <div className="listaTopicosBaloes">
          {topicosFiltrados.map((topico) => {
            const listaRespostas = topico.respostas || [];
            const totalRespostas = listaRespostas.length;
            const mostrarRespostas = Boolean(respostasAbertas[topico.id]);
            const mostrarInput = Boolean(caixaRespostaAberta[topico.id]);

            return (
              <div key={topico.id} className="grupoTopico">
                {/* Balão Branco da Pergunta */}
                <article className="balaoPergunta">
                  <div className="cabecalhoBalao">
                    <span className="avatarBalao">
                      <IconeUsuario />
                    </span>
                    <span className="autorBalao">
                      {topico.anonimo
                        ? "Anônimo"
                        : topico.autor_exibicao || "Usuário"}
                    </span>
                  </div>

                  {topico.titulo && (
                    <p className="tituloBalao">{topico.titulo}</p>
                  )}
                  <p className="textoBalao">{topico.descricao}</p>
                </article>

                {/* Botões Responder e Contador de Respostas */}
                <div className="acoesBalao">
                  {podeResponder && (
                    <button
                      type="button"
                      className="botaoResponderPill"
                      onClick={() => abrirCaixaResposta(topico.id)}
                    >
                      <span>Responder</span>
                      <IconeSetaResponder />
                    </button>
                  )}

                  {totalRespostas > 0 && (
                    <button
                      type="button"
                      className="botaoContadorPill"
                      onClick={() => alternarRespostas(topico.id)}
                      title="Mostrar ou ocultar respostas"
                    >
                      <IconeBalaoContador />
                      <span>{totalRespostas}</span>
                    </button>
                  )}
                </div>

                {/* Formulário de Resposta (apenas usuários autenticados) */}
                {podeResponder && mostrarInput && (
                  <form
                    className="formRespostaBalao"
                    onSubmit={(e) => handleResponder(e, topico.id)}
                  >
                    <input
                      type="text"
                      placeholder="Escreva sua resposta..."
                      value={respostasTexto[topico.id] || ""}
                      onChange={(e) =>
                        setRespostasTexto((prev) => ({
                          ...prev,
                          [topico.id]: e.target.value,
                        }))
                      }
                      required
                    />
                    <button type="submit" className="botaoResponderPill">
                      <span>Enviar</span>
                      <IconeSetaResponder />
                    </button>
                  </form>
                )}

                {/* Balões Azuis das Respostas */}
                {mostrarRespostas && totalRespostas > 0 && (
                  <div className="listaRespostasBaloes">
                    {listaRespostas.map((resp) => (
                      <div key={resp.id} className="balaoResposta">
                        <div className="cabecalhoBalao">
                          <span className="avatarBalao">
                            <IconeUsuario />
                          </span>
                          <span className="autorBalao">
                            {resp.autor_nome}
                            {(resp.autor_perfil === "coordenador" ||
                              resp.autor_perfil === "admin" ||
                              resp.autor_perfil === "docente") && (
                              <span className="badgeCoordBalao">
                                Coordenação / Docente
                              </span>
                            )}
                          </span>
                        </div>
                        <p className="textoBalao">{resp.conteudo}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default Forum;