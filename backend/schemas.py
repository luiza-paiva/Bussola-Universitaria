from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, Field


# --- Usuários & Autenticação ---
class UsuarioBase(BaseModel):
    nome: str = Field(..., min_length=2, max_length=120)
    email: str = Field(..., min_length=5, max_length=160)
    perfil: str = Field(default="discente")
    bio: Optional[str] = None
    lattes_url: Optional[str] = None


class UsuarioCreate(UsuarioBase):
    senha: str = Field(..., min_length=4, max_length=128)


class UsuarioOut(UsuarioBase):
    id: int
    criado_em: datetime

    class Config:
        from_attributes = True


class LoginRequest(BaseModel):
    email: str
    senha: str


class LoginResponse(BaseModel):
    id: int
    nome: str
    email: str
    perfil: str


# --- Grupos de Pesquisa ---
class GrupoPesquisaOut(BaseModel):
    id: int
    nome: str
    sigla: str
    area_codigo: str
    area_label: str
    status_vagas: str
    descricao: str
    contato_email: str
    lattes_url: Optional[str] = None
    coordenador_id: Optional[int] = None

    class Config:
        from_attributes = True


# --- Notícias ---
class NoticiaCreate(BaseModel):
    titulo: str = Field(..., min_length=3, max_length=200)
    resumo: str = Field(..., min_length=3)
    conteudo_completo: Optional[str] = None
    tem_anexo: bool = False
    anexo_url: Optional[str] = None
    autor_id: Optional[int] = None


class NoticiaOut(NoticiaCreate):
    id: int
    publicado_em: datetime

    class Config:
        from_attributes = True


# --- Fórum ---
class RespostaCreate(BaseModel):
    conteudo: str = Field(..., min_length=1)
    autor_id: int


class RespostaOut(BaseModel):
    id: int
    conteudo: str
    criado_em: datetime
    topico_id: int
    autor_id: int
    autor_nome: str
    autor_perfil: str


class TopicoCreate(BaseModel):
    titulo: str = Field(..., min_length=3, max_length=200)
    descricao: str = Field(..., min_length=3)
    autor_id: int
    anonimo: bool = False


class TopicoOut(BaseModel):
    id: int
    titulo: str
    descricao: str
    anonimo: bool
    criado_em: datetime
    autor_exibicao: str
    autor_perfil: str
    respostas: List[RespostaOut] = []