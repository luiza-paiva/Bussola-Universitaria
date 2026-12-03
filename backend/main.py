import hashlib
import os
from pathlib import Path
import sys
from typing import List, Optional

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy import text
from sqlalchemy.orm import Session

BACKEND_DIR = str(Path(__file__).resolve().parent)
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

from database import Base, engine, get_db
import models
import schemas

app = FastAPI(
    title="Bússola Universitária API",
    description="API REST para gestão de notícias, docentes, grupos de pesquisa e fórum acadêmico.",
    version="1.0.0",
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
    if senha_digitada == senha_armazenada:
        return True
    if f"hash_{senha_digitada}" == senha_armazenada:
        return True
    return gerar_hash_senha(senha_digitada) == senha_armazenada


def preparar_banco() -> None:
    Base.metadata.create_all(bind=engine)
    with engine.begin() as conn:
        conn.execute(
            text(
                "ALTER TABLE topicos_forum "
                "ADD COLUMN IF NOT EXISTS anonimo BOOLEAN NOT NULL DEFAULT FALSE"
            )
        )


@app.on_event("startup")
def on_startup():
    preparar_banco()


@app.get("/")
def raiz():
    return {"status": "online", "projeto": "Bússola Universitária"}


# --- Autenticação e Usuários ---


class LoginRequest(BaseModel):
    email: str
    senha: str


class UsuarioUpdate(BaseModel):
    nome: Optional[str] = None
    bio: Optional[str] = None
    lattes_url: Optional[str] = None


@app.post("/login", response_model=schemas.UsuarioOut)
def login(dados: LoginRequest, db: Session = Depends(get_db)):
    usuario = (
        db.query(models.Usuario)
        .filter(models.Usuario.email == dados.email.strip().lower())
        .first()
    )
    if not usuario or not verificar_senha(dados.senha, usuario.senha_hash):
        raise HTTPException(status_code=401, detail="E-mail ou senha inválidos.")
    return usuario


@app.get("/usuarios", response_model=List[schemas.UsuarioOut])
def listar_usuarios(db: Session = Depends(get_db)):
    return db.query(models.Usuario).order_by(models.Usuario.id.asc()).all()


@app.post("/usuarios", response_model=schemas.UsuarioOut, status_code=201)
def criar_usuario(dados: schemas.UsuarioCreate, db: Session = Depends(get_db)):
    email_limpo = dados.email.strip().lower()
    existente = db.query(models.Usuario).filter(models.Usuario.email == email_limpo).first()
    if existente:
        raise HTTPException(status_code=400, detail="Já existe um usuário com este e-mail.")

    novo = models.Usuario(
        nome=dados.nome.strip(),
        email=email_limpo,
        senha_hash=gerar_hash_senha(dados.senha),
        perfil=dados.perfil,
        bio=dados.bio,
        lattes_url=dados.lattes_url,
    )
    db.add(novo)
    db.commit()
    db.refresh(novo)
    return novo


@app.put("/usuarios/{usuario_id}", response_model=schemas.UsuarioOut)
def atualizar_usuario(
    usuario_id: int,
    dados: UsuarioUpdate,
    db: Session = Depends(get_db),
):
    usuario = db.query(models.Usuario).filter(models.Usuario.id == usuario_id).first()
    if not usuario:
        raise HTTPException(status_code=404, detail="Usuário não encontrado.")

    if dados.nome is not None and dados.nome.strip():
        usuario.nome = dados.nome.strip()
    if dados.bio is not None:
        usuario.bio = dados.bio.strip()
    if dados.lattes_url is not None:
        usuario.lattes_url = dados.lattes_url.strip()

    db.commit()
    db.refresh(usuario)
    return usuario


# --- Notícias ---


@app.get("/noticias", response_model=List[schemas.NoticiaOut])
def listar_noticias(db: Session = Depends(get_db)):
    return db.query(models.Noticia).order_by(models.Noticia.id.desc()).all()


@app.post("/noticias", response_model=schemas.NoticiaOut, status_code=201)
def criar_noticia(dados: schemas.NoticiaCreate, db: Session = Depends(get_db)):
    nova = models.Noticia(**dados.model_dump())
    db.add(nova)
    db.commit()
    db.refresh(nova)
    return nova


# --- Grupos de Pesquisa ---


@app.get("/grupos")
def listar_grupos(area: Optional[str] = None, db: Session = Depends(get_db)):
    consulta = db.query(models.GrupoPesquisa)
    if area and area != "todas":
        consulta = consulta.filter(models.GrupoPesquisa.area_codigo == area)
    return consulta.order_by(models.GrupoPesquisa.id.asc()).all()


@app.post("/grupos", status_code=201)
def criar_grupo(dados: dict, db: Session = Depends(get_db)):
    novo = models.GrupoPesquisa(**dados)
    db.add(novo)
    db.commit()
    db.refresh(novo)
    return novo

# --- Fórum ---


def serializar_topico(topico: models.TopicoForum) -> dict:
    autor = topico.autor
    autor_nome_real = autor.nome if autor else "Usuário"
    autor_perfil = autor.perfil if autor else "discente"

    respostas_serializadas = []
    for resp in topico.respostas:
        r_autor = resp.autor
        respostas_serializadas.append(
            {
                "id": resp.id,
                "conteudo": resp.conteudo,
                "topico_id": resp.topico_id,
                "autor_id": resp.autor_id,
                "autor_nome": r_autor.nome if r_autor else "Usuário",
                "autor_perfil": r_autor.perfil if r_autor else "discente",
                "criado_em": resp.criado_em,
            }
        )

    return {
        "id": topico.id,
        "titulo": topico.titulo,
        "descricao": topico.descricao,
        "autor_id": topico.autor_id,
        "anonimo": bool(topico.anonimo),
        "autor_exibicao": "Anônimo" if topico.anonimo else autor_nome_real,
        "autor_perfil": "anonimo" if topico.anonimo else autor_perfil,
        "criado_em": topico.criado_em,
        "respostas": respostas_serializadas,
    }


@app.get("/forum/topicos")
def listar_topicos(db: Session = Depends(get_db)):
    topicos = (
        db.query(models.TopicoForum)
        .order_by(models.TopicoForum.id.desc())
        .all()
    )
    return [serializar_topico(t) for t in topicos]


@app.post("/forum/topicos", status_code=201)
def criar_topico(dados: schemas.TopicoCreate, db: Session = Depends(get_db)):
    novo = models.TopicoForum(
        titulo=dados.titulo,
        descricao=dados.descricao,
        autor_id=dados.autor_id,
        anonimo=bool(getattr(dados, "anonimo", False)),
    )
    db.add(novo)
    db.commit()
    db.refresh(novo)
    return serializar_topico(novo)


@app.post("/forum/topicos/{topico_id}/respostas", status_code=201)
def criar_resposta(
    topico_id: int,
    dados: schemas.RespostaCreate,
    db: Session = Depends(get_db),
):
    if not dados.autor_id:
        raise HTTPException(
            status_code=403,
            detail="Usuários anônimos não podem responder tópicos. Faça login para participar.",
        )

    autor = db.query(models.Usuario).filter(models.Usuario.id == dados.autor_id).first()
    if not autor:
        raise HTTPException(
            status_code=403,
            detail="Apenas usuários autenticados podem responder tópicos.",
        )

    topico = (
        db.query(models.TopicoForum)
        .filter(models.TopicoForum.id == topico_id)
        .first()
    )
    if not topico:
        raise HTTPException(status_code=404, detail="Tópico não encontrado.")

    nova_resposta = models.RespostaForum(
        conteudo=dados.conteudo,
        topico_id=topico_id,
        autor_id=dados.autor_id,
    )
    db.add(nova_resposta)
    db.commit()
    db.refresh(nova_resposta)

    return {
        "id": nova_resposta.id,
        "conteudo": nova_resposta.conteudo,
        "topico_id": nova_resposta.topico_id,
        "autor_id": nova_resposta.autor_id,
        "autor_nome": autor.nome,
        "autor_perfil": autor.perfil,
        "criado_em": nova_resposta.criado_em,
    }


if __name__ == "__main__":
    import uvicorn

    port = int(os.getenv("PORT", "8000"))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)