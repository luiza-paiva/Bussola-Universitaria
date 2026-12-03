from pathlib import Path
import sys

BACKEND_DIR = str(Path(__file__).resolve().parent)
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

from typing import List, Optional
from fastapi import Depends, FastAPI, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

import models
import schemas
from database import Base, engine, get_db

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Bússola Universitária API",
    description="API do sistema Bússola Universitária com persistência em PostgreSQL.",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def healthcheck():
    return {"status": "ok", "projeto": "Bússola Universitária"}


# --- 1. Notícias ---
@app.get("/noticias", response_model=List[schemas.NoticiaOut])
def listar_noticias(db: Session = Depends(get_db)):
    return db.query(models.Noticia).order_by(models.Noticia.id.desc()).all()


@app.post("/noticias", response_model=schemas.NoticiaOut, status_code=status.HTTP_201_CREATED)
def criar_noticia(noticia: schemas.NoticiaCreate, db: Session = Depends(get_db)):
    nova_noticia = models.Noticia(**noticia.model_dump())
    db.add(nova_noticia)
    db.commit()
    db.refresh(nova_noticia)
    return nova_noticia


# --- 2. Grupos de Pesquisa ---
@app.get("/grupos", response_model=List[schemas.GrupoOut])
def listar_grupos(
    area: Optional[str] = Query(default=None, description="Filtrar por area_codigo"),
    db: Session = Depends(get_db),
):
    query = db.query(models.GrupoPesquisa)
    if area and area != "todas":
        query = query.filter(models.GrupoPesquisa.area_codigo == area)
    return query.order_by(models.GrupoPesquisa.id.asc()).all()


@app.post("/grupos", response_model=schemas.GrupoOut, status_code=status.HTTP_201_CREATED)
def criar_grupo(grupo: schemas.GrupoCreate, db: Session = Depends(get_db)):
    novo_grupo = models.GrupoPesquisa(**grupo.model_dump())
    db.add(novo_grupo)
    db.commit()
    db.refresh(novo_grupo)
    return novo_grupo


# --- 3. Fórum ---
@app.get("/forum/topicos", response_model=List[schemas.TopicoOut])
def listar_topicos(db: Session = Depends(get_db)):
    return db.query(models.TopicoForum).order_by(models.TopicoForum.id.desc()).all()


@app.post("/forum/topicos", response_model=schemas.TopicoOut, status_code=status.HTTP_201_CREATED)
def criar_topico(topico: schemas.TopicoCreate, db: Session = Depends(get_db)):
    autor = db.query(models.Usuario).filter(models.Usuario.id == topico.autor_id).first()
    if not autor:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Autor informado não encontrado.",
        )
    novo_topico = models.TopicoForum(**topico.model_dump())
    db.add(novo_topico)
    db.commit()
    db.refresh(novo_topico)
    return novo_topico


@app.post(
    "/forum/topicos/{topico_id}/respostas",
    response_model=schemas.RespostaOut,
    status_code=status.HTTP_201_CREATED,
)
def criar_resposta(
    topico_id: int,
    resposta: schemas.RespostaCreate,
    db: Session = Depends(get_db),
):
    topico = db.query(models.TopicoForum).filter(models.TopicoForum.id == topico_id).first()
    if not topico:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Tópico não encontrado.",
        )
    autor = db.query(models.Usuario).filter(models.Usuario.id == resposta.autor_id).first()
    if not autor:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Autor informado não encontrado.",
        )
    nova_resposta = models.RespostaForum(topico_id=topico_id, **resposta.model_dump())
    db.add(nova_resposta)
    db.commit()
    db.refresh(nova_resposta)
    return nova_resposta


# --- 4. Usuários / Discentes ---
@app.get("/usuarios", response_model=List[schemas.UsuarioOut])
def listar_usuarios(db: Session = Depends(get_db)):
    return db.query(models.Usuario).order_by(models.Usuario.id.asc()).all()


@app.post("/usuarios", response_model=schemas.UsuarioOut, status_code=status.HTTP_201_CREATED)
def criar_usuario(usuario: schemas.UsuarioCreate, db: Session = Depends(get_db)):
    existente = db.query(models.Usuario).filter(models.Usuario.email == usuario.email).first()
    if existente:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Já existe um usuário cadastrado com este e-mail.",
        )
    dados = usuario.model_dump(exclude={"senha"})
    novo_usuario = models.Usuario(
        **dados,
        senha_hash=f"hash_{usuario.senha}",
    )
    db.add(novo_usuario)
    db.commit()
    db.refresh(novo_usuario)
    return novo_usuario