import { useEffect, useState } from "react";
import { apiGet, apiPost } from "../services/api";
import "../styles/Admin.css";

function Admin() {
  const [titulo, setTitulo] = useState("");
  const [resumo, setResumo] = useState("");
  const [conteudoCompleto, setConteudoCompleto] = useState("");
  const [temAnexo, setTemAnexo] = useState(false);
  const [anexoUrl, setAnexoUrl] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  const [topicos, setTopicos] = useState([]);
  const [carregandoTopicos, setCarregandoTopicos] = useState(true);

  async function carregarTopicos() {
    try {
      setCarregandoTopicos(true);
      const dados = await apiGet("/forum/topicos");
      setTopicos(Array.isArray(dados) ? dados : []);
    } catch (err) {
      setErro(err.message || "Erro ao carregar dúvidas do fórum.");
    } finally {
      setCarregandoTopicos(false);
    }
  }

  useEffect(() => {
    carregarTopicos();
  }, []);

  async function handleCadastrarNoticia(e) {
    e.preventDefault();
    try {
      setEnviando(true);
      setErro("");
      setMensagem("");

      await apiPost("/noticias", {
        titulo,
        resumo,
        conteudo_completo: conteudoCompleto || null,
        tem_anexo: temAnexo,
        anexo_url: temAnexo && anexoUrl ? anexoUrl : null,
      });

      setTitulo("");
      setResumo("");
      setConteudoCompleto("");
      setTemAnexo(false);
      setAnexoUrl("");
      setMensagem("Notícia publicada com sucesso!");
    } catch (err) {
      setErro(err.message || "Não foi possível publicar a notícia.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section className="paginaAdmin">
      <h2>Painel do Administrador</h2>

      <div className="cardAdmin">
        <h3>Cadastrar Notícia</h3>
        {mensagem && <p className="msgSucesso">{mensagem}</p>}
        {erro && (
          <p className="msgErro" role="alert">
            {erro}
          </p>
        )}

        <form className="formAdmin" onSubmit={handleCadastrarNoticia}>
          <div className="campoAdmin">
            <label htmlFor="tituloNoticia">Título</label>
            <input
              id="tituloNoticia"
              type="text"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              required
            />
          </div>

          <div className="campoAdmin">
            <label htmlFor="resumoNoticia">Resumo</label>
            <textarea
              id="resumoNoticia"
              value={resumo}
              onChange={(e) => setResumo(e.target.value)}
              required
            />
          </div>

          <div className="campoAdmin">
            <label htmlFor="conteudoNoticia">Conteúdo completo (opcional)</label>
            <textarea
              id="conteudoNoticia"
              value={conteudoCompleto}
              onChange={(e) => setConteudoCompleto(e.target.value)}
            />
          </div>

          <label className="checkboxAdmin">
            <input
              type="checkbox"
              checked={temAnexo}
              onChange={(e) => setTemAnexo(e.target.checked)}
            />
            Possui anexo
          </label>

          {temAnexo && (
            <div className="campoAdmin">
              <label htmlFor="anexoUrl">URL do anexo</label>
              <input
                id="anexoUrl"
                type="text"
                value={anexoUrl}
                onChange={(e) => setAnexoUrl(e.target.value)}
                placeholder="https://..."
              />
            </div>
          )}

          <button type="submit" className="botaoAdmin" disabled={enviando}>
            {enviando ? "Publicando..." : "Publicar notícia"}
          </button>
        </form>
      </div>

      <div className="cardAdmin">
        <h3>Dúvidas e Tópicos do Fórum</h3>
        {carregandoTopicos && <p>Carregando tópicos...</p>}
        {!carregandoTopicos && topicos.length === 0 && (
          <p>Nenhuma dúvida registrada até o momento.</p>
        )}
        <ul className="listaTopicosAdmin">
          {topicos.map((topico) => (
            <li key={topico.id} className="itemTopicoAdmin">
              <strong>{topico.titulo}</strong> — {topico.descricao} (
              {topico.respostas ? topico.respostas.length : 0} respostas)
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default Admin;