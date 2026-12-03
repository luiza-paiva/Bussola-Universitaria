import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiGet, apiPost } from "../services/api";
import { useAuth } from "../auth/contexto";
import "../styles/Forum.css";

function isPerfilAdmin(perfil) {
  return perfil === "admin" || perfil === "coordenador";
}

function Forum({ busca = "" }) {
  const { usuario, entrarAnonimo } = useAuth();
  const navigate = useNavigate();

  const [topicos, setTopicos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [postarAnonimo, setPostarAnonimo] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [respostasTexto, setRespostasTexto] = useState({});

  const podeInteragir = Boolean(usuario);
  const modoAnonimoAtivo = Boolean(usuario?.anonimo) || postarAnonimo;

  async function carregarDados() {
    try {
      setCarregando(true);
      setErro("");
      const dadosTopicos = await apiGet("/forum/topicos");
      setTopicos(Array.isArray(dadosTopicos) ? dadosTopicos : []);
    } catch (err) {
      setErro(err.message || "Erro ao carregar o fórum.");
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarDados();
  }, []);

  async function handleCriarTopico(e) {
    e.preventDefault();
    if (!usuario) return;

    try {
      setEnviando(true);
      setErro("");
      await apiPost("/forum/topicos", {
        titulo,
        descricao,
        autor_id: usuario.id,
        anonimo: modoAnonimoAtivo,
      });
      setTitulo("");
      setDescricao("");
      if (!usuario.anonimo) {
        setPostarAnonimo(false);
      }
      await carregarDados();
    } catch (err) {
      setErro(err.message || "Não foi possível publicar o tópico.");
    } finally {
      setEnviando(false);
    }
  }

  async function handleResponder(e, topicoId) {
    e.preventDefault();
    if (!usuario) return;

    const texto = (respostasTexto[topicoId] || "").trim();
    if (!texto) return;

    try {
      setErro("");
      await apiPost(`/forum/topicos/${topicoId}/respostas`, {
        conteudo: texto,
        autor_id: usuario.id,
      });
      setRespostasTexto((prev) => ({ ...prev, [topicoId]: "" }));
      await carregarDados();
    } catch (err) {
      setErro(err.message || "Não foi possível enviar a resposta.");
    }
  }

  const termo = busca.trim().toLowerCase();
  const topicosFiltrados = termo
    ? topicos.filter((t) => {
        const noTitulo = (t.titulo || "").toLowerCase().includes(termo);
        const naDesc = (t.descricao || "").toLowerCase().includes(termo);
        const noAutor = (t.autor_exibicao || "").toLowerCase().includes(termo);
        const nasRespostas = (t.respostas || []).some((r) =>
          (r.conteudo || "").toLowerCase().includes(termo)
        );
        return noTitulo || naDesc || noAutor || nasRespostas;
      })
    : topicos;

  return (
    <section className="paginaForum">
      <h2>Fórum de Dúvidas</h2>

      {erro && (
        <p className="msgErro" role="alert">
          {erro}
        </p>
      )}

      {!podeInteragir ? (
        <div className="avisoAcessoForum">
          <p>
            Para publicar dúvidas ou responder aos tópicos, entre com sua conta
            institucional ou ative o modo anônimo.
          </p>
          <div className="acoesAcessoForum">
            <button
              type="button"
              className="botaoForum"
              onClick={() => navigate("/login")}
            >
              Fazer login
            </button>
            <button
              type="button"
              className="botaoSecundarioForum"
              onClick={() => entrarAnonimo()}
            >
              Participar como anônimo
            </button>
          </div>
        </div>
      ) : (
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

            {!usuario.anonimo ? (
              <label className="checkboxAnonimo">
                <input
                  type="checkbox"
                  checked={postarAnonimo}
                  onChange={(e) => setPostarAnonimo(e.target.checked)}
                />
                Publicar este tópico de forma anônima (seu nome ficará oculto)
              </label>
            ) : (
              <p className="autorTopico">
                <span className="badgeAnonimo">Modo Anônimo Ativo</span>
                Suas dúvidas serão publicadas sem exibir seu nome.
              </p>
            )}

            <button type="submit" className="botaoForum" disabled={enviando}>
              {enviando ? "Publicando..." : "Publicar tópico"}
            </button>
          </form>
        </div>
      )}

      {carregando && <p>Carregando tópicos...</p>}

      {!carregando && topicosFiltrados.length === 0 && (
        <p>
          {termo
            ? `Nenhum tópico encontrado para "${busca}".`
            : "Nenhum tópico publicado ainda. Seja o primeiro a perguntar!"}
        </p>
      )}

      {topicosFiltrados.map((topico) => {
        const topicoDeAdmin = isPerfilAdmin(topico.autor_perfil);

        return (
          <article key={topico.id} className="cardForum">
            <div className="cabecalhoTopico">
              <h3>{topico.titulo}</h3>
              <p className="autorTopico">
                <span>
                  Publicado por <strong>{topico.autor_exibicao}</strong>
                </span>
                {topico.anonimo && (
                  <span className="badgeAnonimo">Anônimo</span>
                )}
                {topicoDeAdmin && <span className="badgeAdmin">Admin</span>}
              </p>
            </div>

            <p>{topico.descricao}</p>

            <div className="listaRespostas">
              <h4>
                Respostas ({topico.respostas ? topico.respostas.length : 0})
              </h4>

              {topico.respostas && topico.respostas.length > 0 ? (
                topico.respostas.map((resp) => {
                  const respostaDeAdmin = isPerfilAdmin(resp.autor_perfil);

                  return (
                    <div
                      key={resp.id}
                      className={
                        respostaDeAdmin
                          ? "itemResposta itemRespostaAdmin"
                          : "itemResposta"
                      }
                    >
                      <div className="cabecalhoResposta">
                        <strong>{resp.autor_nome}</strong>
                        {respostaDeAdmin && (
                          <span className="badgeAdmin">Admin</span>
                        )}
                      </div>
                      <p className="textoResposta">{resp.conteudo}</p>
                    </div>
                  );
                })
              ) : (
                <p>Nenhuma resposta ainda.</p>
              )}

              {podeInteragir ? (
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
              ) : (
                <p className="textoBloqueioResposta">
                  Entre na sua conta ou ative o modo anônimo acima para
                  responder a este tópico.
                </p>
              )}
            </div>
          </article>
        );
      })}
    </section>
  );
}

export default Forum;