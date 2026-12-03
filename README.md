# Bússola Universitária

Sistema web que reúne notícias da universidade, discentes, grupos de pesquisa, grade curricular e dúvidas frequentes com respostas. O coordenador cadastra as notícias.

## Relatório

O que arquivo está presente na pasta docs

## Arquitetura

**Estilo adotado:** cliente-servidor (comunicação) combinado com monólito modular em camadas (organização interna).

- **Cliente:** SPA que roda no navegador do aluno ou do coordenador.
- **Servidor:** API REST em FastAPI, com módulos por domínio.
- **Camadas em cada módulo:** router → service → repository → banco de dados.
- **Comunicação:** HTTP, com troca de dados em JSON.

## Tecnologias

- Front-end: React (Vite)
- Back-end: FastAPI (Python)
- Banco de dados: PostgreSQL

## Estrutura

- backend/: API em FastAPI
- frontend/: SPA em React (Vite)
- docs/: documentação da entrega

## Como executar

### Pré-requisitos

- Python 3.10+ (testado com `psycopg[binary]` para compatibilidade com wheels binárias sem compilação manual)
- PostgreSQL 17 rodando localmente (porta `5432`) com o banco `bussola_universitaria` criado
- Node.js e npm (para o front-end)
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

### Front-end

Em outro terminal, a partir da raiz do projeto:

```powershell
cd frontend
npm install
npm run dev
```

Aplicação em `http://localhost:5173`.

### Testes

```powershell
cd backend
pytest
```

## Equipe

- Luiza
- Victor