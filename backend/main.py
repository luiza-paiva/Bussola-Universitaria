from pathlib import Path
import sys
import hashlib

BACKEND_DIR = str(Path(__file__).resolve().parent)
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

from typing import List, Optional
from fastapi import Depends, FastAPI, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.orm import Session, joinedload

from database import Base, engine, get_db
import models
import schemas

Base.metadata.create_all(bind=engine)

# Garante que a coluna 'anonimo' exista mesmo em bancos criados anteriormente
with engine.begin() as conn:
    conn.execute(
        text(
            "ALTER TABLE topicos_forum ADD COLUMN IF NOT EXISTS anonimo BOOLEAN NOT NULL DEFAULT FALSE;"
        )
    )

app = FastAPI(
    title="Bússola Universitária API",
    description="API REST do sistema Bússola Universitária (UFPI - CSHNB)",
    version="1.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def gerar_hash_senha(senha: str) -> str:
    return hashlib.sha256(senha.encode("utf-8")).hexdigest()


def verificar_senha(senha_digitada: str, senha_armazenada: str) -> bool:
    if not senha_armazenada:
        return False
    return (
        gerar_hash_senha(senha_digitada) == senha_armazenada
        or senha_digitada == senha_armazenada
        or f"hash_{senha_digitada}" == senha_armazenada
    )


def serializar_resposta(resp: models.RespostaForum) -> schemas.RespostaOut:
    autor = resp.autor
    return schemas.RespostaOut(
        id=resp.id,
        conteudo=resp.conteudo,
        criado_em=resp.criado_em,
        topico_id=resp.topico_id,
        autor_id=resp.autor_id,
        autor_nome=autor.nome if autor else "Usuário",
        autor_perfil=autor.perfil if autor else "discente",
    )


def serializar_topico(topico: models.TopicoForum) -> schemas.TopicoOut:
    autor = topico.autor
    if topico.anonimo:
        autor_exibicao = "Anônimo"
        autor_perfil = "anonimo"
    else:
        autor_exibicao = autor.nome if autor else "Usuário"
        autor_perfil = autor.perfil if autor else "discente"

    respostas_ordenadas = sorted(topico.respostas, key=lambda r: r.criado_em)
    return schemas.TopicoOut(
        id=topico.id,
        titulo=topico.titulo,
        descricao=topico.descricao,
        anonimo=topico.anonimo,
        criado_em=topico.criado_em,
        autor_exibicao=autor_exibicao,
        autor_perfil=autor_perfil,
        respostas=[serializar_resposta(r) for r in respostas_ordenadas],
    )


@app.get("/")
def root():
    return {"status": "online", "sistema": "Bússola Universitária API"}


# --- Autenticação e Usuários ---
@app.post("/login", response_model=schemas.LoginResponse)
def login(dados: schemas.LoginRequest, db: Session = Depends(get_db)):
    usuario = (
        db.query(models.Usuario)
        .filter(models.Usuario.email == dados.email.strip().lower())
        .first()
    )
    if not usuario or not verificar_senha(dados.senha, usuario.senha_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="E-mail ou senha inválidos.",
        )
    return schemas.LoginResponse(
        id=usuario.id,
        nome=usuario.nome,
        email=usuario.email,
        perfil=usuario.perfil,
    )


@app.get("/usuarios", response_model=List[schemas.UsuarioOut])
def listar_usuarios(db: Session = Depends(get_db)):
    return db.query(models.Usuario).order_by(models.Usuario.nome.asc()).all()


@app.post("/usuarios", response_model=schemas.UsuarioOut, status_code=status.HTTP_201_CREATED)
def criar_usuario(dados: schemas.UsuarioCreate, db: Session = Depends(get_db)):
    email_norm = dados.email.strip().lower()
    existente = db.query(models.Usuario).filter(models.Usuario.email == email_norm).first()
    if existente:
        raise HTTPException(status_code=400, detail="Já existe um usuário com este e-mail.")

    novo = models.Usuario(
        nome=dados.nome.strip(),
        email=email_norm,
        senha_hash=gerar_hash_senha(dados.senha),
        perfil=dados.perfil,
        bio=dados.bio,
        lattes_url=dados.lattes_url,
    )
    db.add(novo)
    db.commit()
    db.refresh(novo)
    return novo


# --- Notícias ---
@app.get("/noticias", response_model=List[schemas.NoticiaOut])
def listar_noticias(db: Session = Depends(get_db)):
    return (
        db.query(models.Noticia)
        .order_by(models.Noticia.publicado_em.desc(), models.Noticia.id.desc())
        .all()
    )


@app.post("/noticias", response_model=schemas.NoticiaOut, status_code=status.HTTP_201_CREATED)
def criar_noticia(dados: schemas.NoticiaCreate, db: Session = Depends(get_db)):
    nova = models.Noticia(
        titulo=dados.titulo,
        resumo=dados.resumo,
        conteudo_completo=dados.conteudo_completo,
        tem_anexo=dados.tem_anexo,
        anexo_url=dados.anexo_url,
        autor_id=dados.autor_id,
    )
    db.add(nova)
    db.commit()
    db.refresh(nova)
    return nova


# --- Grupos de Pesquisa ---
@app.get("/grupos", response_model=List[schemas.GrupoPesquisaOut])
def listar_grupos(
    area: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    query = db.query(models.GrupoPesquisa)
    if area and area != "todas":
        query = query.filter(models.GrupoPesquisa.area_codigo == area)
    return query.order_by(models.GrupoPesquisa.nome.asc()).all()


# --- Fórum ---
@app.get("/forum/topicos", response_model=List[schemas.TopicoOut])
def listar_topicos(db: Session = Depends(get_db)):
    topicos = (
        db.query(models.TopicoForum)
        .options(
            joinedload(models.TopicoForum.autor),
            joinedload(models.TopicoForum.respostas).joinedload(models.RespostaForum.autor),
        )
        .order_by(models.TopicoForum.criado_em.desc(), models.TopicoForum.id.desc())
        .all()
    )
    return [serializar_topico(t) for t in topicos]


@app.post("/forum/topicos", response_model=schemas.TopicoOut, status_code=status.HTTP_201_CREATED)
def criar_topico(dados: schemas.TopicoCreate, db: Session = Depends(get_db)):
    autor = db.query(models.Usuario).filter(models.Usuario.id == dados.autor_id).first()
    if not autor:
        raise HTTPException(status_code=404, detail="Usuário autor não encontrado.")

    novo = models.TopicoForum(
        titulo=dados.titulo,
        descricao=dados.descricao,
        autor_id=dados.autor_id,
        anonimo=dados.anonimo,
    )
    db.add(novo)
    db.commit()
    db.refresh(novo)

    topico_carregado = (
        db.query(models.TopicoForum)
        .options(
            joinedload(models.TopicoForum.autor),
            joinedload(models.TopicoForum.respostas).joinedload(models.RespostaForum.autor),
        )
        .filter(models.TopicoForum.id == novo.id)
        .first()
    )
    return serializar_topico(topico_carregado)


@app.post(
    "/forum/topicos/{topico_id}/respostas",
    response_model=schemas.RespostaOut,
    status_code=status.HTTP_201_CREATED,
)
def responder_topico(
    topico_id: int,
    dados: schemas.RespostaCreate,
    db: Session = Depends(get_db),
):
    topico = db.query(models.TopicoForum).filter(models.TopicoForum.id == topico_id).first()
    if not topico:
        raise HTTPException(status_code=404, detail="Tópico não encontrado.")

    autor = db.query(models.Usuario).filter(models.Usuario.id == dados.autor_id).first()
    if not autor:
        raise HTTPException(status_code=404, detail="Usuário autor não encontrado.")

    nova_resposta = models.RespostaForum(
        conteudo=dados.conteudo,
        topico_id=topico_id,
        autor_id=dados.autor_id,
    )
    db.add(nova_resposta)
    db.commit()
    db.refresh(nova_resposta)
    return serializar_resposta(nova_resposta)