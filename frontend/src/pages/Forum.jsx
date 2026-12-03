import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/contexto";
import { apiDelete, apiGet, apiPost, apiPut, apiUpload } from "../services/api";
import "../styles/Forum.css";

const CATEGORIAS_FORUM = [
  "Regimento Acadêmico",
  "Bolsas e Auxílios",
  "Monitoria",
  "Iniciação Científica",
  "Vida Universitária",
  "Mapa do Campus",
];

function ehImagem(url = "") {
  return /\.(png|jpe?g|webp|gif)$/i.test(url);
}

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

function ExibicaoAnexo({ url, nome }) {
  if (!url) return null;

  if (ehImagem(url)) {
    return (
      <div className="anexoImagemBox">
        <a href={url} target="_blank" rel="noreferrer">
          <img src={url} alt={nome || "Imagem anexada"} className="anexoImagemPreview" />
        </a>
      </div>
    );
  }

  return (
    <a href={url} target="_blank" rel="noreferrer" className="anexoDocumentoLink">
      📎 {nome || "Abrir documento anexado"}
    </a>
  );
}

function Forum({ busca = "" }) {
  const { usuario, entrarAnonimo } = useAuth();

  const [topicos, setTopicos] = useState([]);
  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [categoriaNova, setCategoriaNova] = useState("Vida Universitária");
  const [anonimo, setAnonimo] = useState(false);
  const [arquivoTopico, setArquivoTopico] = useState(null);

  const [filtroCategoria, setFiltroCategoria] = useState("todas");
  const [filtroStatus, setFiltroStatus] = useState("todos");

  const [respostasAbertas, setRespostasAbertas] = useState({});
  const [caixaRespostaAberta, setCaixaRespostaAberta] = useState({});
  const [respostasTexto, setRespostasTexto] = useState({});
  const [arquivosResposta, setArquivosResposta] = useState({});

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
  const ehAdmin = Boolean(
    usuario &&
      !usuario.anonimo &&
      (usuario.papel === "admin" ||
        usuario.perfil === "coordenador" ||
        usuario.perfil === "admin")
  );

  async function handleCriarTopico(e) {
    e.preventDefault();
    if (!usuario) return;

    try {
      setEnviando(true);
      setErro("");

      let dadosAnexo = { anexo_url: null, anexo_nome: null };
      if (arquivoTopico) {
        dadosAnexo = await apiUpload("/forum/upload", arquivoTopico);
      }

      await apiPost("/forum/topicos", {
        titulo: titulo.trim(),
        descricao: descricao.trim(),
        categoria: categoriaNova,
        autor_id: usuario.anonimo ? null : usuario.id,
        anonimo: Boolean(usuario.anonimo || anonimo),
        anexo_url: dadosAnexo.anexo_url,
        anexo_nome: dadosAnexo.anexo_nome,
      });

      setTitulo("");
      setDescricao("");
      setAnonimo(false);
      setArquivoTopico(null);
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
    const arquivo = arquivosResposta[topicoId];
    if (!conteudo && !arquivo) return;

    try {
      setErro("");

      let dadosAnexo = { anexo_url: null, anexo_nome: null };
      if (arquivo) {
        dadosAnexo = await apiUpload("/forum/upload", arquivo);
      }

      await apiPost(`/forum/topicos/${topicoId}/respostas`, {
        conteudo: conteudo || "Anexo enviado.",
        autor_id: usuario.id,
        anexo_url: dadosAnexo.anexo_url,
        anexo_nome: dadosAnexo.anexo_nome,
      });

      setRespostasTexto((prev) => ({ ...prev, [topicoId]: "" }));
      setArquivosResposta((prev) => ({ ...prev, [topicoId]: null }));
      setCaixaRespostaAberta((prev) => ({ ...prev, [topicoId]: false }));
      setRespostasAbertas((prev) => ({ ...prev, [topicoId]: true }));
      await carregarTopicos();
    } catch (err) {
      setErro(err.message || "Erro ao enviar resposta.");
    }
  }

  async function handleMarcarSolucao(respostaId) {
    if (!podeResponder) return;
    try {
      setErro("");
      await apiPut(`/forum/respostas/${respostaId}/solucao?usuario_id=${usuario.id}`, {});
      await carregarTopicos();
    } catch (err) {
      setErro(err.message || "Erro ao marcar solução.");
    }
  }

  async function handleExcluirTopico(topicoId) {
    if (!ehAdmin) return;
    const confirmar = window.confirm("Deseja realmente excluir este tópico e suas respostas?");
    if (!confirmar) return;

    try {
      setErro("");
      await apiDelete(`/forum/topicos/${topicoId}?moderador_id=${usuario.id}`);
      await carregarTopicos();
    } catch (err) {
      setErro(err.message || "Erro ao excluir tópico.");
    }
  }

  async function handleExcluirResposta(respostaId) {
    if (!ehAdmin) return;
    const confirmar = window.confirm("Deseja realmente excluir esta resposta?");
    if (!confirmar) return;

    try {
      setErro("");
      await apiDelete(`/forum/respostas/${respostaId}?moderador_id=${usuario.id}`);
      await carregarTopicos();
    } catch (err) {
      setErro(err.message || "Erro ao excluir resposta.");
    }
  }

  function podeGerenciarSolucao(topico) {
    if (!podeResponder) return false;
    const ehDono = topico.autor_id !== null && topico.autor_id === usuario.id;
    const ehStaff = ["coordenador", "admin", "docente"].includes(usuario.perfil);
    return ehDono || ehStaff;
  }

  const termo = busca.trim().toLowerCase();
  const topicosFiltrados = topicos.filter((t) => {
    if (filtroCategoria !== "todas" && (t.categoria || "Vida Universitária") !== filtroCategoria) {
      return false;
    }
    if (filtroStatus === "resolvido" && !t.resolvido) return false;
    if (filtroStatus === "aberto" && t.resolvido) return false;

    if (!termo) return true;
    const noTitulo = (t.titulo || "").toLowerCase().includes(termo);
    const naDesc = (t.descricao || "").toLowerCase().includes(termo);
    const naCat = (t.categoria || "").toLowerCase().includes(termo);
    const nasResp = (t.respostas || []).some((r) =>
      (r.conteudo || "").toLowerCase().includes(termo)
    );
    return noTitulo || naDesc || naCat || nasResp;
  });

  return (
    <section className="forumContainer">
      <h2>Fórum Acadêmico</h2>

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

          <div className="linhaFormTopico">
            <input
              type="text"
              placeholder="Título resumido da dúvida"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              required
            />

            <select
              value={categoriaNova}
              onChange={(e) => setCategoriaNova(e.target.value)}
              aria-label="Categoria da dúvida"
            >
              {CATEGORIAS_FORUM.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <textarea
            placeholder="Escreva sua pergunta aqui..."
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            required
          />

          <div className="rodapeFormTopico">
            <label className="botaoAnexoLabel">
              📎 {arquivoTopico ? arquivoTopico.name : "Anexar imagem ou documento"}
              <input
                type="file"
                accept=".png,.jpg,.jpeg,.webp,.gif,.pdf,.doc,.docx"
                onChange={(e) => setArquivoTopico(e.target.files?.[0] || null)}
                hidden
              />
            </label>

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
          </div>

          <button
            type="submit"
            className="botaoPrincipalForum"
            disabled={enviando}
          >
            {enviando ? "Publicando..." : "Publicar Pergunta"}
          </button>
        </form>
      )}

      <div className="barraFiltrosForum">
        <select
          value={filtroCategoria}
          onChange={(e) => setFiltroCategoria(e.target.value)}
          aria-label="Filtrar por categoria"
        >
          <option value="todas">Todas as categorias</option>
          {CATEGORIAS_FORUM.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <select
          value={filtroStatus}
          onChange={(e) => setFiltroStatus(e.target.value)}
          aria-label="Filtrar por status"
        >
          <option value="todos">Todos os status</option>
          <option value="aberto">Em aberto</option>
          <option value="resolvido">Resolvidos</option>
        </select>
      </div>

      {carregando ? (
        <p>Carregando tópicos...</p>
      ) : topicosFiltrados.length === 0 ? (
        <p>Nenhum tópico encontrado para os filtros selecionados.</p>
      ) : (
        <div className="listaTopicosBaloes">
          {topicosFiltrados.map((topico) => {
            const listaRespostas = topico.respostas || [];
            const totalRespostas = listaRespostas.length;
            const mostrarRespostas = Boolean(respostasAbertas[topico.id]);
            const mostrarInput = Boolean(caixaRespostaAberta[topico.id]);

            return (
              <div key={topico.id} className="grupoTopico">
                <article className="balaoPergunta">
                  <div className="cabecalhoBalaoEspacado">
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

                    <div className="tagsTopicoBalao">
                      <span className="tagCategoriaBalao">
                        {topico.categoria || "Vida Universitária"}
                      </span>
                      {topico.resolvido && (
                        <span className="tagResolvidoBalao">✓ Resolvido</span>
                      )}
                      {ehAdmin && (
                        <button
                          type="button"
                          className="botaoExcluirModeracao"
                          onClick={() => handleExcluirTopico(topico.id)}
                          title="Excluir publicação"
                        >
                          Excluir
                        </button>
                      )}
                    </div>
                  </div>

                  {topico.titulo && (
                    <p className="tituloBalao">{topico.titulo}</p>
                  )}
                  <p className="textoBalao">{topico.descricao}</p>

                  <ExibicaoAnexo
                    url={topico.anexo_url}
                    nome={topico.anexo_nome}
                  />
                </article>

                <div className="acoesBalao">
                  {podeResponder && (
                    <button
                      type="button"
                      className="botaoResponderPill"
                      onClick={() =>
                        setCaixaRespostaAberta((prev) => ({
                          ...prev,
                          [topico.id]: !prev[topico.id],
                        }))
                      }
                    >
                      <span>Responder</span>
                      <IconeSetaResponder />
                    </button>
                  )}

                  {totalRespostas > 0 && (
                    <button
                      type="button"
                      className="botaoContadorPill"
                      onClick={() =>
                        setRespostasAbertas((prev) => ({
                          ...prev,
                          [topico.id]: !prev[topico.id],
                        }))
                      }
                      title="Mostrar ou ocultar respostas"
                    >
                      <IconeBalaoContador />
                      <span>{totalRespostas}</span>
                    </button>
                  )}
                </div>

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

                    <label
                      className="botaoAnexoCompacto"
                      title="Anexar imagem ou documento"
                    >
                      📎 {arquivosResposta[topico.id]?.name || "Anexo"}
                      <input
                        type="file"
                        accept=".png,.jpg,.jpeg,.webp,.gif,.pdf,.doc,.docx"
                        onChange={(e) =>
                          setArquivosResposta((prev) => ({
                            ...prev,
                            [topico.id]: e.target.files?.[0] || null,
                          }))
                        }
                        hidden
                      />
                    </label>

                    <button type="submit" className="botaoResponderPill">
                      <span>Enviar</span>
                      <IconeSetaResponder />
                    </button>
                  </form>
                )}

                {mostrarRespostas && totalRespostas > 0 && (
                  <div className="listaRespostasBaloes">
                    {listaRespostas.map((resp) => (
                      <div
                        key={resp.id}
                        className={`balaoResposta ${
                          resp.eh_solucao ? "balaoSolucao" : ""
                        }`}
                      >
                        <div className="cabecalhoBalaoEspacado">
                          <div className="cabecalhoBalao">
                            <span className="avatarBalao">
                              <IconeUsuario />
                            </span>
                            <span className="autorBalao">
                              {resp.autor_nome}
                              {["coordenador", "admin", "docente"].includes(
                                resp.autor_perfil
                              ) && (
                                <span className="badgeCoordBalao">
                                  Coordenação / Docente
                                </span>
                              )}
                            </span>
                          </div>

                          <div className="tagsTopicoBalao">
                            {resp.eh_solucao && (
                              <span className="tagResolvidoBalao">
                                ✓ Solução
                              </span>
                            )}
                            {podeGerenciarSolucao(topico) && (
                              <button
                                type="button"
                                className="botaoMarcarSolucao"
                                onClick={() => handleMarcarSolucao(resp.id)}
                              >
                                {resp.eh_solucao
                                  ? "Desmarcar solução"
                                  : "Marcar como solução"}
                              </button>
                            )}
                            {ehAdmin && (
                              <button
                                type="button"
                                className="botaoExcluirModeracao"
                                onClick={() => handleExcluirResposta(resp.id)}
                                title="Excluir resposta"
                              >
                                Excluir
                              </button>
                            )}
                          </div>
                        </div>

                        <p className="textoBalao">{resp.conteudo}</p>

                        <ExibicaoAnexo
                          url={resp.anexo_url}
                          nome={resp.anexo_nome}
                        />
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