from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, ConfigDict, EmailStr


# --- Usuários / Discentes ---
class UsuarioBase(BaseModel):
    nome: str
    email: EmailStr
    perfil: str = "discente"
    bio: Optional[str] = None
    lattes_url: Optional[str] = None


class UsuarioCreate(UsuarioBase):
    senha: str


class UsuarioOut(UsuarioBase):
    id: int
    criado_em: datetime
    model_config = ConfigDict(from_attributes=True)


# --- Grupos de Pesquisa ---
class GrupoBase(BaseModel):
    nome: str
    sigla: str
    area_codigo: str
    area_label: str
    status_vagas: str = "Vagas abertas"
    descricao: str
    contato_email: EmailStr
    lattes_url: Optional[str] = None
    coordenador_id: Optional[int] = None


class GrupoCreate(GrupoBase):
    pass


class GrupoOut(GrupoBase):
    id: int
    model_config = ConfigDict(from_attributes=True)


# --- Notícias ---
class NoticiaBase(BaseModel):
    titulo: str
    resumo: str
    conteudo_completo: Optional[str] = None
    tem_anexo: bool = False
    anexo_url: Optional[str] = None
    autor_id: Optional[int] = None


class NoticiaCreate(NoticiaBase):
    pass


class NoticiaOut(NoticiaBase):
    id: int
    publicado_em: datetime
    model_config = ConfigDict(from_attributes=True)


# --- Fórum ---
class RespostaCreate(BaseModel):
    conteudo: str
    autor_id: int


class RespostaOut(BaseModel):
    id: int
    conteudo: str
    criado_em: datetime
    topico_id: int
    autor_id: int
    model_config = ConfigDict(from_attributes=True)


class TopicoCreate(BaseModel):
    titulo: str
    descricao: str
    autor_id: int


class TopicoOut(BaseModel):
    id: int
    titulo: str
    descricao: str
    criado_em: datetime
    autor_id: int
    respostas: List[RespostaOut] = []
    model_config = ConfigDict(from_attributes=True)