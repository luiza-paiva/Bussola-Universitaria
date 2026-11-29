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