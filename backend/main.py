import hashlib
import os
import shutil
import sys
import uuid
from typing import Optional

from fastapi import Depends, FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import text
from sqlalchemy.orm import Session

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

import models
from database import engine, get_db

models.Base.metadata.create_all(bind=engine)

with engine.begin() as conn:
    conn.execute(
        text(
            "ALTER TABLE topicos_forum ADD COLUMN IF NOT EXISTS categoria VARCHAR(80) DEFAULT 'Vida Universitária' NOT NULL"
        )
    )
    conn.execute(
        text(
            "ALTER TABLE topicos_forum ADD COLUMN IF NOT EXISTS resolvido BOOLEAN DEFAULT FALSE NOT NULL"
        )
    )
    conn.execute(
        text("ALTER TABLE topicos_forum ADD COLUMN IF NOT EXISTS anexo_url TEXT")
    )
    conn.execute(
        text(
            "ALTER TABLE topicos_forum ADD COLUMN IF NOT EXISTS anexo_nome VARCHAR(255)"
        )
    )
    conn.execute(
        text("ALTER TABLE topicos_forum ALTER COLUMN autor_id DROP NOT NULL")
    )
    conn.execute(
        text(
            "ALTER TABLE respostas_forum ADD COLUMN IF NOT EXISTS eh_solucao BOOLEAN DEFAULT FALSE NOT NULL"
        )
    )
    conn.execute(
        text("ALTER TABLE respostas_forum ADD COLUMN IF NOT EXISTS anexo_url TEXT")
    )
    conn.execute(
        text(
            "ALTER TABLE respostas_forum ADD COLUMN IF NOT EXISTS anexo_nome VARCHAR(255)"
        )
    )

app = FastAPI(
    title="Bússola Universitária API",
    description="API do portal de suporte acadêmico da UFPI - CSHNB",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = os.path.join(BASE_DIR, "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

EXTENSOES_PERMITIDAS = {
    ".png",
    ".jpg",
    ".jpeg",
    ".webp",
    ".gif",
    ".pdf",
    ".doc",
    ".docx",
}


def gerar_hash_senha(senha: str) -> str:
    return hashlib.sha256(senha.encode("utf-8")).hexdigest()


def verificar_senha(senha_digitada: str, senha_armazenada: str) -> bool:
    if not senha_armazenada:
        return False
    hash_digitado = gerar_hash_senha(senha_digitada)
    if senha_armazenada == hash_digitado:
        return True
    if senha_armazenada.startswith("hash_"):
        return senha_armazenada == f"hash_{senha_digitada}"
    return senha_armazenada == senha_digitada


@app.get("/")
def raiz():
    return {"status": "online", "sistema": "Bússola Universitária"}


# --- Autenticação e Usuários ---


@app.post("/login")
def login(dados: dict, db: Session = Depends(get_db)):
    email_limpo = dados.get("email", "").strip().lower()
    senha = dados.get("senha", "")
    usuario = (
        db.query(models.Usuario)
        .filter(models.Usuario.email == email_limpo)
        .first()
    )

    if not usuario or not verificar_senha(senha, usuario.senha_hash):
        raise HTTPException(status_code=401, detail="E-mail ou senha inválidos.")

    papel = "admin" if usuario.perfil in ("coordenador", "admin") else usuario.perfil

    return {
        "id": usuario.id,
        "nome": usuario.nome,
        "email": usuario.email,
        "perfil": usuario.perfil,
        "papel": papel,
        "bio": usuario.bio,
        "lattes_url": usuario.lattes_url,
    }


@app.get("/usuarios")
def listar_usuarios(perfil: Optional[str] = None, db: Session = Depends(get_db)):
    consulta = db.query(models.Usuario)
    if perfil:
        consulta = consulta.filter(models.Usuario.perfil == perfil)
    usuarios = consulta.order_by(models.Usuario.id.asc()).all()
    return [
        {
            "id": u.id,
            "nome": u.nome,
            "email": u.email,
            "perfil": u.perfil,
            "bio": u.bio,
            "lattes_url": u.lattes_url,
            "criado_em": u.criado_em,
        }
        for u in usuarios
    ]


@app.post("/usuarios", status_code=201)
def criar_usuario(dados: dict, db: Session = Depends(get_db)):
    email_limpo = dados.get("email", "").strip().lower()
    existente = (
        db.query(models.Usuario)
        .filter(models.Usuario.email == email_limpo)
        .first()
    )
    if existente:
        raise HTTPException(status_code=400, detail="E-mail já cadastrado.")

    novo = models.Usuario(
        nome=dados.get("nome", "").strip(),
        email=email_limpo,
        senha_hash=gerar_hash_senha(dados.get("senha", "")),
        perfil=dados.get("perfil") or "discente",
        bio=dados.get("bio"),
        lattes_url=dados.get("lattes_url"),
    )
    db.add(novo)
    db.commit()
    db.refresh(novo)
    return {
        "id": novo.id,
        "nome": novo.nome,
        "email": novo.email,
        "perfil": novo.perfil,
        "bio": novo.bio,
        "lattes_url": novo.lattes_url,
    }


@app.put("/usuarios/{usuario_id}")
def atualizar_usuario(
    usuario_id: int, dados: dict, db: Session = Depends(get_db)
):
    usuario = (
        db.query(models.Usuario)
        .filter(models.Usuario.id == usuario_id)
        .first()
    )
    if not usuario:
        raise HTTPException(status_code=404, detail="Usuário não encontrado.")

    if "nome" in dados and dados["nome"].strip():
        usuario.nome = dados["nome"].strip()
    if "bio" in dados:
        usuario.bio = dados["bio"]
    if "lattes_url" in dados:
        usuario.lattes_url = dados["lattes_url"]

    db.commit()
    db.refresh(usuario)

    papel = "admin" if usuario.perfil in ("coordenador", "admin") else usuario.perfil
    return {
        "id": usuario.id,
        "nome": usuario.nome,
        "email": usuario.email,
        "perfil": usuario.perfil,
        "papel": papel,
        "bio": usuario.bio,
        "lattes_url": usuario.lattes_url,
    }


# --- Notícias ---


@app.get("/noticias")
def listar_noticias(db: Session = Depends(get_db)):
    return db.query(models.Noticia).order_by(models.Noticia.id.desc()).all()


@app.post("/noticias", status_code=201)
def criar_noticia(dados: dict, db: Session = Depends(get_db)):
    nova = models.Noticia(
        titulo=dados.get("titulo", "").strip(),
        resumo=dados.get("resumo", "").strip(),
        conteudo_completo=dados.get("conteudo_completo") or dados.get("conteudo"),
        tem_anexo=bool(dados.get("tem_anexo", False)),
        anexo_url=dados.get("anexo_url"),
        autor_id=dados.get("autor_id"),
    )
    db.add(nova)
    db.commit()
    db.refresh(nova)
    return nova


@app.delete("/noticias/{noticia_id}")
def excluir_noticia(noticia_id: int, db: Session = Depends(get_db)):
    noticia = (
        db.query(models.Noticia).filter(models.Noticia.id == noticia_id).first()
    )
    if not noticia:
        raise HTTPException(status_code=404, detail="Notícia não encontrada.")
    db.delete(noticia)
    db.commit()
    return {"ok": True}


# --- Grupos de Pesquisa ---


@app.get("/grupos")
def listar_grupos(area: Optional[str] = None, db: Session = Depends(get_db)):
    consulta = db.query(models.GrupoPesquisa)
    if area and area != "todas":
        consulta = consulta.filter(models.GrupoPesquisa.area_codigo == area)
    return consulta.order_by(models.GrupoPesquisa.id.asc()).all()


@app.post("/grupos", status_code=201)
def criar_grupo(dados: dict, db: Session = Depends(get_db)):
    novo = models.GrupoPesquisa(
        nome=dados.get("nome", "").strip(),
        sigla=dados.get("sigla", "").strip(),
        area_codigo=dados.get("area_codigo") or dados.get("area") or "geral",
        area_label=dados.get("area_label", "Geral").strip(),
        status_vagas=dados.get("status_vagas", "Vagas abertas"),
        descricao=dados.get("descricao", "").strip(),
        contato_email=dados.get("contato_email", "").strip(),
        lattes_url=dados.get("lattes_url"),
        coordenador_id=dados.get("coordenador_id"),
    )
    db.add(novo)
    db.commit()
    db.refresh(novo)
    return novo


@app.put("/grupos/{grupo_id}")
def atualizar_grupo(grupo_id: int, dados: dict, db: Session = Depends(get_db)):
    grupo = (
        db.query(models.GrupoPesquisa)
        .filter(models.GrupoPesquisa.id == grupo_id)
        .first()
    )
    if not grupo:
        raise HTTPException(status_code=404, detail="Grupo não encontrado.")
    for campo in (
        "nome",
        "sigla",
        "area_codigo",
        "area_label",
        "status_vagas",
        "descricao",
        "contato_email",
        "lattes_url",
        "coordenador_id",
    ):
        if campo in dados:
            setattr(grupo, campo, dados[campo])
    db.commit()
    db.refresh(grupo)
    return grupo


@app.delete("/grupos/{grupo_id}")
def excluir_grupo(grupo_id: int, db: Session = Depends(get_db)):
    grupo = (
        db.query(models.GrupoPesquisa)
        .filter(models.GrupoPesquisa.id == grupo_id)
        .first()
    )
    if not grupo:
        raise HTTPException(status_code=404, detail="Grupo não encontrado.")
    db.delete(grupo)
    db.commit()
    return {"ok": True}


# --- Fórum ---


def serializar_topico(t: models.TopicoForum) -> dict:
    autor_exibicao = "Anônimo"
    autor_perfil = "discente"
    if not t.anonimo and t.autor:
        autor_exibicao = t.autor.nome
        autor_perfil = t.autor.perfil

    respostas_lista = []
    for r in t.respostas:
        respostas_lista.append(
            {
                "id": r.id,
                "conteudo": r.conteudo,
                "eh_solucao": bool(r.eh_solucao),
                "anexo_url": r.anexo_url,
                "anexo_nome": r.anexo_nome,
                "autor_id": r.autor_id,
                "autor_nome": r.autor.nome if r.autor else "Usuário",
                "autor_perfil": r.autor.perfil if r.autor else "discente",
                "criado_em": r.criado_em,
            }
        )

    return {
        "id": t.id,
        "titulo": t.titulo,
        "descricao": t.descricao,
        "categoria": t.categoria or "Vida Universitária",
        "anonimo": bool(t.anonimo),
        "resolvido": bool(t.resolvido),
        "anexo_url": t.anexo_url,
        "anexo_nome": t.anexo_nome,
        "autor_id": t.autor_id,
        "autor_exibicao": autor_exibicao,
        "autor_nome": autor_exibicao,
        "autor_perfil": autor_perfil,
        "criado_em": t.criado_em,
        "respostas": respostas_lista,
    }


@app.post("/forum/upload")
async def upload_anexo_forum(arquivo: UploadFile = File(...)):
    _, ext = os.path.splitext(arquivo.filename or "")
    ext = ext.lower()
    if ext not in EXTENSOES_PERMITIDAS:
        raise HTTPException(
            status_code=400,
            detail="Formato não permitido. Envie imagens (PNG, JPG, WEBP, GIF) ou documentos (PDF, DOC, DOCX).",
        )

    nome_salvo = f"{uuid.uuid4().hex}{ext}"
    caminho_destino = os.path.join(UPLOAD_DIR, nome_salvo)

    with open(caminho_destino, "wb") as buffer:
        shutil.copyfileobj(arquivo.file, buffer)

    return {
        "anexo_url": f"http://localhost:8000/uploads/{nome_salvo}",
        "anexo_nome": arquivo.filename,
    }


@app.get("/forum/topicos")
def listar_topicos(
    categoria: Optional[str] = None,
    status: Optional[str] = None,
    db: Session = Depends(get_db),
):
    consulta = db.query(models.TopicoForum)
    if categoria and categoria != "todas":
        consulta = consulta.filter(models.TopicoForum.categoria == categoria)
    if status == "resolvido":
        consulta = consulta.filter(models.TopicoForum.resolvido.is_(True))
    elif status == "aberto":
        consulta = consulta.filter(models.TopicoForum.resolvido.is_(False))

    topicos = consulta.order_by(models.TopicoForum.id.desc()).all()
    return [serializar_topico(t) for t in topicos]


@app.post("/forum/topicos", status_code=201)
def criar_topico(dados: dict, db: Session = Depends(get_db)):
    novo = models.TopicoForum(
        titulo=dados.get("titulo", "").strip(),
        descricao=dados.get("descricao", "").strip(),
        categoria=dados.get("categoria") or "Vida Universitária",
        autor_id=dados.get("autor_id"),
        anonimo=bool(dados.get("anonimo", False)),
        anexo_url=dados.get("anexo_url"),
        anexo_nome=dados.get("anexo_nome"),
        resolvido=False,
    )
    db.add(novo)
    db.commit()
    db.refresh(novo)
    return serializar_topico(novo)


@app.post("/forum/topicos/{topico_id}/respostas", status_code=201)
def criar_resposta(topico_id: int, dados: dict, db: Session = Depends(get_db)):
    autor_id = dados.get("autor_id")
    if not autor_id:
        raise HTTPException(
            status_code=403,
            detail="Usuários anônimos não podem responder tópicos.",
        )

    autor = (
        db.query(models.Usuario).filter(models.Usuario.id == autor_id).first()
    )
    if not autor:
        raise HTTPException(status_code=403, detail="Usuário não encontrado.")

    topico = (
        db.query(models.TopicoForum)
        .filter(models.TopicoForum.id == topico_id)
        .first()
    )
    if not topico:
        raise HTTPException(status_code=404, detail="Tópico não encontrado.")

    nova_resposta = models.RespostaForum(
        conteudo=dados.get("conteudo", "").strip(),
        topico_id=topico_id,
        autor_id=autor_id,
        anexo_url=dados.get("anexo_url"),
        anexo_nome=dados.get("anexo_nome"),
        eh_solucao=False,
    )
    db.add(nova_resposta)
    db.commit()
    db.refresh(nova_resposta)

    return {
        "id": nova_resposta.id,
        "conteudo": nova_resposta.conteudo,
        "eh_solucao": False,
        "anexo_url": nova_resposta.anexo_url,
        "anexo_nome": nova_resposta.anexo_nome,
        "topico_id": nova_resposta.topico_id,
        "autor_id": nova_resposta.autor_id,
        "autor_nome": autor.nome,
        "autor_perfil": autor.perfil,
        "criado_em": nova_resposta.criado_em,
    }


@app.put("/forum/respostas/{resposta_id}/solucao")
def marcar_solucao(
    resposta_id: int, usuario_id: int, db: Session = Depends(get_db)
):
    resposta = (
        db.query(models.RespostaForum)
        .filter(models.RespostaForum.id == resposta_id)
        .first()
    )
    if not resposta:
        raise HTTPException(status_code=404, detail="Resposta não encontrada.")

    usuario = (
        db.query(models.Usuario).filter(models.Usuario.id == usuario_id).first()
    )
    if not usuario:
        raise HTTPException(status_code=403, detail="Usuário inválido.")

    topico = resposta.topico
    eh_dono_topico = (
        topico.autor_id is not None and topico.autor_id == usuario.id
    )
    eh_staff = usuario.perfil in ("coordenador", "admin", "docente")

    if not (eh_dono_topico or eh_staff):
        raise HTTPException(
            status_code=403,
            detail="Apenas o autor da pergunta ou a coordenação pode marcar a solução.",
        )

    novo_estado = not bool(resposta.eh_solucao)
    for r in topico.respostas:
        r.eh_solucao = False

    resposta.eh_solucao = novo_estado
    topico.resolvido = novo_estado
    db.commit()

    return {"ok": True, "resolvido": topico.resolvido}


@app.delete("/forum/topicos/{topico_id}")
def excluir_topico(
    topico_id: int,
    moderador_id: int,
    motivo: str = "Removido pela moderação",
    db: Session = Depends(get_db),
):
    moderador = (
        db.query(models.Usuario)
        .filter(models.Usuario.id == moderador_id)
        .first()
    )
    if not moderador or moderador.perfil not in ("coordenador", "admin"):
        raise HTTPException(
            status_code=403,
            detail="Apenas administradores podem excluir publicações.",
        )

    topico = (
        db.query(models.TopicoForum)
        .filter(models.TopicoForum.id == topico_id)
        .first()
    )
    if not topico:
        raise HTTPException(status_code=404, detail="Tópico não encontrado.")

    log = models.LogModeracao(
        tipo_alvo="topico",
        alvo_id=topico.id,
        resumo_conteudo=f"{topico.titulo}: {topico.descricao[:150]}",
        motivo=motivo,
        moderador_id=moderador.id,
    )
    db.add(log)
    db.delete(topico)
    db.commit()
    return {"ok": True}


@app.delete("/forum/respostas/{resposta_id}")
def excluir_resposta(
    resposta_id: int,
    moderador_id: int,
    motivo: str = "Removido pela moderação",
    db: Session = Depends(get_db),
):
    moderador = (
        db.query(models.Usuario)
        .filter(models.Usuario.id == moderador_id)
        .first()
    )
    if not moderador or moderador.perfil not in ("coordenador", "admin"):
        raise HTTPException(
            status_code=403,
            detail="Apenas administradores podem excluir respostas.",
        )

    resposta = (
        db.query(models.RespostaForum)
        .filter(models.RespostaForum.id == resposta_id)
        .first()
    )
    if not resposta:
        raise HTTPException(status_code=404, detail="Resposta não encontrada.")

    log = models.LogModeracao(
        tipo_alvo="resposta",
        alvo_id=resposta.id,
        resumo_conteudo=resposta.conteudo[:180],
        motivo=motivo,
        moderador_id=moderador.id,
    )
    db.add(log)
    db.delete(resposta)
    db.commit()
    return {"ok": True}