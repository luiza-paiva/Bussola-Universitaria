# Bússola Universitária

Sistema web que reúne notícias da universidade, discentes, grupos de pesquisa, grade curricular e dúvidas frequentes com respostas. O coordenador cadastra as notícias.

## Arquitetura

**Estilo adotado:** cliente-servidor (comunicação) combinado com monólito modular em camadas (organização interna).

- **Cliente:** SPA que roda no navegador do aluno ou do coordenador.
- **Servidor:** API REST em FastAPI, com módulos por domínio.
- **Camadas em cada módulo:** router → service → repository → banco de dados.
- **Comunicação:** HTTP, com troca de dados em JSON.

## Tecnologias

- Back-end: FastAPI (Python)
- Banco de dados: PostgreSQL
- Front-end: SPA consumindo a API REST

## Como executar

### Pré-requisitos
- Python 3.10+
- Git

### Back-end

```powershell
git clone https://github.com/luiza-paiva/Bussola-Universitaria.git
cd Bussola-Universitaria\backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload
```

O servidor sobe em `http://127.0.0.1:8000`. A documentação interativa da API (Swagger) fica em `http://127.0.0.1:8000/docs`.

### Testes

```powershell
pytest
```