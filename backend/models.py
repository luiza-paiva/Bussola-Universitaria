from datetime import datetime
from pathlib import Path
import sys

BACKEND_DIR = str(Path(__file__).resolve().parent)
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
)
from sqlalchemy.orm import relationship
from database import Base


class Usuario(Base):
    __tablename__ = "usuarios"

    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String(120), nullable=False)
    email = Column(String(160), unique=True, nullable=False, index=True)
    senha_hash = Column(String(255), nullable=False)
    perfil = Column(String(30), nullable=False, default="discente")
    bio = Column(Text, nullable=True)
    lattes_url = Column(String(255), nullable=True)
    criado_em = Column(DateTime, default=datetime.utcnow, nullable=False)

    grupos_coordenados = relationship("GrupoPesquisa", back_populates="coordenador")
    noticias = relationship("Noticia", back_populates="autor")
    topicos = relationship(
        "TopicoForum", back_populates="autor", cascade="all, delete-orphan"
    )
    respostas = relationship(
        "RespostaForum", back_populates="autor", cascade="all, delete-orphan"
    )


class GrupoPesquisa(Base):
    __tablename__ = "grupos_pesquisa"

    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String(160), nullable=False)
    sigla = Column(String(30), nullable=False)
    area_codigo = Column(String(30), nullable=False, index=True)
    area_label = Column(String(80), nullable=False)
    status_vagas = Column(String(50), nullable=False, default="Vagas abertas")
    descricao = Column(Text, nullable=False)
    contato_email = Column(String(160), nullable=False)
    lattes_url = Column(String(255), nullable=True)
    coordenador_id = Column(
        Integer, ForeignKey("usuarios.id", ondelete="SET NULL"), nullable=True
    )

    coordenador = relationship("Usuario", back_populates="grupos_coordenados")


class Noticia(Base):
    __tablename__ = "noticias"

    id = Column(Integer, primary_key=True, index=True)
    titulo = Column(String(200), nullable=False)
    resumo = Column(Text, nullable=False)
    conteudo_completo = Column(Text, nullable=True)
    tem_anexo = Column(Boolean, default=False, nullable=False)
    anexo_url = Column(String(255), nullable=True)
    publicado_em = Column(DateTime, default=datetime.utcnow, nullable=False)
    autor_id = Column(
        Integer, ForeignKey("usuarios.id", ondelete="SET NULL"), nullable=True
    )

    autor = relationship("Usuario", back_populates="noticias")


class TopicoForum(Base):
    __tablename__ = "topicos_forum"

    id = Column(Integer, primary_key=True, index=True)
    titulo = Column(String(200), nullable=False)
    descricao = Column(Text, nullable=False)
    categoria = Column(String(80), default="Vida Universitária", nullable=False)
    anonimo = Column(Boolean, default=False, nullable=False)
    resolvido = Column(Boolean, default=False, nullable=False)
    anexo_url = Column(Text, nullable=True)
    anexo_nome = Column(String(255), nullable=True)
    criado_em = Column(DateTime, default=datetime.utcnow, nullable=False)
    autor_id = Column(
        Integer, ForeignKey("usuarios.id", ondelete="CASCADE"), nullable=True
    )

    autor = relationship("Usuario", back_populates="topicos")
    respostas = relationship(
        "RespostaForum",
        back_populates="topico",
        cascade="all, delete-orphan",
    )


class RespostaForum(Base):
    __tablename__ = "respostas_forum"

    id = Column(Integer, primary_key=True, index=True)
    conteudo = Column(Text, nullable=False)
    eh_solucao = Column(Boolean, default=False, nullable=False)
    anexo_url = Column(Text, nullable=True)
    anexo_nome = Column(String(255), nullable=True)
    criado_em = Column(DateTime, default=datetime.utcnow, nullable=False)
    topico_id = Column(
        Integer, ForeignKey("topicos_forum.id", ondelete="CASCADE"), nullable=False
    )
    autor_id = Column(
        Integer, ForeignKey("usuarios.id", ondelete="CASCADE"), nullable=False
    )

    topico = relationship("TopicoForum", back_populates="respostas")
    autor = relationship("Usuario", back_populates="respostas")


class LogModeracao(Base):
    __tablename__ = "logs_moderacao"

    id = Column(Integer, primary_key=True, index=True)
    tipo_alvo = Column(String(30), nullable=False)
    alvo_id = Column(Integer, nullable=False)
    resumo_conteudo = Column(Text, nullable=False)
    motivo = Column(String(255), nullable=False)
    moderador_id = Column(
        Integer, ForeignKey("usuarios.id", ondelete="SET NULL"), nullable=True
    )
    criado_em = Column(DateTime, default=datetime.utcnow, nullable=False)