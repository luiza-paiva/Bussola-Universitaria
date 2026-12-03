import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../auth/contexto";
import { apiGet, apiPut } from "../services/api";
import fotoUser from "../assets/usuario.png";
import "../styles/Perfil.css";

function Perfil() {
  const { usuario } = useAuth();

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [perfilTipo, setPerfilTipo] = useState("");
  const [bio, setBio] = useState("");
  const [lattesUrl, setLattesUrl] = useState("");
  const [meusTopicos, setMeusTopicos] = useState([]);

  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState("");

  useEffect(() => {
    if (!usuario) return;

    if (usuario.anonimo) {
      setNome("Visitante Anônimo");
      setEmail("Sessão temporária sem e-mail institucional");
      setPerfilTipo("anonimo");
      setCarregando(false);
      return;
    }

    let ativo = true;

    async function carregarPerfil() {
      try {
        setCarregando(true);
        setErro("");
        const [usuarios, topicos] = await Promise.all([
          apiGet("/usuarios"),
          apiGet("/forum/topicos").catch(() => []),
        ]);

        if (!ativo) return;

        const atual = Array.isArray(usuarios)
          ? usuarios.find((u) => u.id === usuario.id)
          : null;

        if (atual) {
          setNome(atual.nome || "");
          setEmail(atual.email || "");
          setPerfilTipo(atual.perfil || usuario.papel || "discente");
          setBio(atual.bio || "");
          setLattesUrl(atual.lattes_url || "");
        } else {
          setNome(usuario.nome || "");
          setEmail(usuario.email || "");
          setPerfilTipo(usuario.papel || "discente");
        }

        if (Array.isArray(topicos)) {
          setMeusTopicos(topicos.filter((t) => t.autor_id === usuario.id));
        }
      } catch (err) {
        if (ativo) {
          setErro(err.message || "Não foi possível carregar os dados do perfil.");
        }
      } finally {
        if (ativo) setCarregando(false);
      }
    }

    carregarPerfil();
    return () => {
      ativo = false;
    };
  }, [usuario]);

  if (!usuario) {
    return <Navigate to="/login" />;
  }

  async function handleSalvar(e) {
    e.preventDefault();
    if (usuario.anonimo) return;

    try {
      setSalvando(true);
      setErro("");
      setMensagem("");

      await apiPut(`/usuarios/${usuario.id}`, {
        nome,
        bio,
        lattes_url: lattesUrl,
      });

      const salvoLocal = JSON.parse(localStorage.getItem("bussola_usuario") || "{}");
      if (salvoLocal && salvoLocal.id === usuario.id) {
        localStorage.setItem(
          "bussola_usuario",
          JSON.stringify({ ...salvoLocal, nome })
        );
      }

      setMensagem("Perfil atualizado com sucesso!");
    } catch (err) {
      setErro(err.message || "Erro ao salvar alterações.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <section className="paginaPerfil">
      <h2>Meu Perfil</h2>

      {carregando && <p>Carregando informações...</p>}
      {erro && <p role="alert">{erro}</p>}

      {!carregando && (
        <div className="cardPerfil">
          <div className="cabecalhoPerfil">
            <img src={fotoUser} alt={`Foto de ${nome}`} />
            <div>
              <h3>{nome}</h3>
              <p>{email}</p>
              <span className="badgePerfil">{perfilTipo}</span>
            </div>
          </div>

          {usuario.anonimo ? (
            <p>
              Você está navegando no <strong>Modo Anônimo</strong>. Faça login com
              uma conta institucional para editar sua biografia e acompanhar seu
              histórico.
            </p>
          ) : (
            <form className="formPerfil" onSubmit={handleSalvar}>
              <div className="campoPerfil">
                <label htmlFor="perfilNome">Nome completo</label>
                <input
                  id="perfilNome"
                  type="text"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  required
                />
              </div>

              <div className="campoPerfil">
                <label htmlFor="perfilBio">Biografia / Áreas de interesse</label>
                <textarea
                  id="perfilBio"
                  placeholder="Descreva seu curso, período ou linhas de pesquisa..."
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                />
              </div>

              <div className="campoPerfil">
                <label htmlFor="perfilLattes">Link do Currículo Lattes</label>
                <input
                  id="perfilLattes"
                  type="url"
                  placeholder="http://lattes.cnpq.br/..."
                  value={lattesUrl}
                  onChange={(e) => setLattesUrl(e.target.value)}
                />
              </div>

              {mensagem && <p className="msgSucessoPerfil">{mensagem}</p>}

              <button type="submit" className="botaoPerfil" disabled={salvando}>
                {salvando ? "Salvando..." : "Salvar alterações"}
              </button>
            </form>
          )}
        </div>
      )}

      {!carregando && !usuario.anonimo && (
        <div className="cardPerfil">
          <h3>Minhas dúvidas publicadas no Fórum ({meusTopicos.length})</h3>

          {meusTopicos.length === 0 ? (
            <p>Você ainda não publicou nenhum tópico no fórum.</p>
          ) : (
            meusTopicos.map((t) => (
              <div key={t.id} className="itemHistoricoPerfil">
                <strong>{t.titulo}</strong>
                <p>{t.descricao}</p>
                <small>
                  Respostas recebidas: {t.respostas ? t.respostas.length : 0}
                  {t.anonimo ? " (Publicado como anônimo)" : ""}
                </small>
              </div>
            ))
          )}
        </div>
      )}
    </section>
  );
}

export default Perfil;