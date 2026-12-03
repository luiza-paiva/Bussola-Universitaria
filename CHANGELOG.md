# Changelog

### Adicionado
- Categorização de tópicos no Fórum (`categoria`) com filtros por tema e status (`aberto`/`resolvido`) em `backend/main.py`, `backend/models.py` e `frontend/src/pages/Forum.jsx`.
- Marcação de resposta como solução oficial no Fórum (`PUT /forum/respostas/{id}/solucao`), atualizando o indicador `eh_solucao` e o estado `resolvido` do tópico.
- Suporte a envio e visualização de anexos (imagens e documentos) em tópicos e respostas do Fórum via endpoint `POST /forum/upload` (`/uploads`) e função `apiUpload` em `frontend/src/services/api.js`.
- Moderação auditada no Fórum (`DELETE /forum/topicos/{id}` e `DELETE /forum/respostas/{id}`) com registro de histórico na tabela `logs_moderacao` (`LogModeracao` em `backend/models.py`) e função `apiDelete` em `frontend/src/services/api.js`.
- Página de Perfil do Usuário (`frontend/src/pages/Perfil.jsx`) com visualização de dados institucionais, edição de nome, biografia e link do Currículo Lattes (`PUT /usuarios/{id}`), além do histórico de dúvidas publicadas no fórum.
- Função `apiPut` na camada de serviço HTTP (`frontend/src/services/api.js`) para atualização de registros via requisições `PUT`.
- Documentação técnica final do projeto em LaTeX contemplando identificação, descrição da solução, requisitos, arquitetura, diagrama, tecnologias, banco de dados, funcionalidades, decisões técnicas, casos de teste, atributos de qualidade, limitações e melhorias futuras.
- Filtro global de busca em tempo real (`busca`) repassado de `frontend/src/App.jsx` para todas as páginas de consulta (`Noticias.jsx`, `Docentes.jsx`, `Grupos.jsx`, `Forum.jsx` e `Faq.jsx`).
- Exibição do e-mail institucional (`docente.email`) e link para o currículo Lattes nos cards da página **Docentes** (`frontend/src/pages/Docentes.jsx`).
- Carga inicial expandida em `backend/seed.py` com operação `upsert` segura para docentes fictícios (Fulano, Ciclana, Beltrano e Deltrana), biografias detalhadas, 5 grupos de pesquisa cobrindo todas as áreas do filtro (com quantidade de membros), 4 notícias com descrições completas e 4 tópicos respondidos no fórum/FAQ.
- Endpoint `POST /login` e `POST /usuarios` em `backend/main.py` com verificação e hash SHA-256 de senhas.
- Suporte a postagem anônima (`anonimo`) na tabela `topicos_forum` com migração automática segura na inicialização da API.
- Gerenciamento real de sessão no front-end (`frontend/src/auth/contexto.js` e `frontend/src/auth/AuthProvider.jsx`) com persistência em `localStorage` e modo visitante anônimo.
- Controle de acesso no Fórum (`frontend/src/pages/Forum.jsx`) exigindo autenticação ou ativação do modo anônimo para publicar tópicos e respostas.
- Identificação visual de respostas e tópicos publicados por administradores/coordenadores (`badgeAdmin`) e postagens anônimas (`badgeAnonimo`) em `frontend/src/styles/Forum.css`.
- Banco de dados relacional em **PostgreSQL 17** (`bussola_universitaria`) integrado ao back-end.
- Camada de persistência com **SQLAlchemy** (`backend/database.py` e `backend/models.py`) definindo as tabelas `usuarios`, `grupos_pesquisa`, `noticias`, `topicos_forum` e `respostas_forum`.
- Validação de entrada e saída com **Pydantic** (`backend/schemas.py`).
- Endpoints REST completos em `backend/main.py` (`GET` e `POST`) para **Notícias**, **Grupos de Pesquisa** (com filtro por área), **Fórum** (tópicos e respostas aninhadas) e **Usuários**, além de rota raiz de status (`/`).
- Documentação interativa da API via Swagger UI (`/docs`) validada e operacional.
- Configuração de **CORS** para comunicação entre o front-end (Vite) e a API FastAPI.
- Camada de serviço HTTP no front-end (`frontend/src/services/api.js`) com funções `apiGet` e `apiPost` conectadas à API FastAPI.
- Estilos dedicados para o Painel Administrativo (`frontend/src/styles/Admin.css`) e para o Fórum/FAQ (`frontend/src/styles/Forum.css`) seguindo a identidade visual do projeto.
- Esqueleto do front-end com React (Vite).
- Páginas iniciais: Notícias, Discentes, Grupos de Pesquisa, Grade e Dúvidas.
- Menu de navegação com rotas (React Router).
- Barra de pesquisa no cabeçalho.
- Estilos globais, cabeçalho e rodapé.
- Página de login.
- Carrossel de destaques na página de Notícias com navegação por botões e transição via classes CSS.
- Conteúdo inicial de notícias acadêmicas (PIBIC, TCC, monitoria e Semana Acadêmica) e suporte a ícone de anexo.

### Alterado
- Interface e estilos do **Fórum** (`frontend/src/pages/Forum.jsx` e `frontend/src/styles/Forum.css`) atualizados para seleção de categoria, anexo de arquivos, destaque visual de solução oficial e controles de moderação.
- Layout do **Fórum** (`frontend/src/pages/Forum.jsx` e `frontend/src/styles/Forum.css`) reformulado para balões de conversa (perguntas em balões brancos e respostas recuadas em azul-claro) com contador interativo de respostas.
- Regra de permissões no Fórum (`backend/main.py` e `frontend/src/pages/Forum.jsx`): usuários no modo anônimo podem publicar perguntas, mas apenas usuários autenticados podem enviar respostas.
- Layout da página **Dúvidas** (`frontend/src/pages/Faq.jsx` e `frontend/src/styles/Faq.css`) atualizado para barras brancas retráteis (accordion) com animação suave de abertura e fechamento.
- Rodapé institucional (`frontend/src/App.jsx` e CSS global) expandido com três colunas contendo descrição do portal, links de navegação rápida, contatos da coordenação e endereço do Campus Senador Helvídio Nunes de Barros (UFPI).
- Atualização dos registros iniciais em `backend/seed.py` para enriquecer as descrições das notícias, informar a quantidade de membros em cada laboratório e vincular os docentes coordenadores.
- Tela de login (`frontend/src/pages/Login.jsx`) integrada à API real (`POST /login`) e ao fluxo de acesso anônimo.
- Padronização dos e-mails institucionais no `backend/seed.py` e no banco de dados para o domínio `@ufpi.edu.br`.
- Integração das páginas **Notícias** (`Noticias.jsx`), **Docentes** (`Docentes.jsx`) e **Grupos de Pesquisa** (`Grupos.jsx`) com os endpoints da API REST (`GET /noticias`, `GET /usuarios`, `GET /grupos`), substituindo os arquivos `.json` estáticos e mantendo o layout original.
- Implementação da página **Administrador** (`Admin.jsx`) integrada com `POST /noticias` para publicação de notícias com suporte a anexo e listagem de tópicos do fórum.
- Implementação das páginas **Fórum** (`Forum.jsx`) e **FAQ** (`Faq.jsx`) integradas com `GET` e `POST` de tópicos e respostas, exibindo dúvidas institucionais e tópicos respondidos pela comunidade.
- Estrutura e instruções de execução do back-end no `README.md` (uso de `python -m uvicorn main:app --reload` na pasta `backend/` e suporte a wheels binárias do `psycopg`).
- Hierarquia de cores e tipografia em tons de azul e cinza-ardósia para melhor contraste em fundos claros.
- Layout da tela de login para caixa branca centralizada com borda, sombra, maior respiro interno e dimensões responsivas ajustadas.
- Cabeçalho dos cards de Discentes para exibir foto e nome lado a lado.
- Estrutura e estilos do carrossel separados do JSX, controlando o slide ativo pelo CSS.

### Corrigido
- Compatibilidade retroativa do esquema relacional em `backend/models.py` e `backend/main.py` (`area_codigo` em `grupos_pesquisa` e `conteudo_completo` em `noticias`) com migrações automáticas seguras para preservar a exibição das Notícias, Grupos de Pesquisa e carga do `seed.py`.
- Erro de sintaxe na declaração de `API_URL` em `frontend/src/services/api.js` e ajuste do schema das rotas `/grupos` em `backend/main.py`.
- Contraste de cor do texto e ícones nos botões escuros (`Responder` e `Enviar`) e no contador de respostas do Fórum em `frontend/src/styles/Forum.css`.
- Compatibilidade de validação de senhas em `backend/main.py` para aceitar credenciais iniciais sem o prefixo literal `hash_` armazenado no seed.
- Importação case-sensitive de `Docentes.css` em `frontend/src/pages/Docentes.jsx` para compatibilidade entre Windows e Linux.
- Mapeamento dos campos retornados pela API em `snake_case` (`tem_anexo`, `anexo_url`, `lattes_url`, `area_label`, `status_vagas`, `contato_email`) nos componentes do front-end.
- Resolução de caminhos de importação (`sys.path`) no `backend/main.py` e `backend/models.py` para suportar recarregamento automático (`--reload`) no Windows sem `ModuleNotFoundError`.
- Diferença de largura entre os cards de notícias causada por cards fora do contêiner `.noticias`.
- Sintaxe de transparência na borda de `.botaoArquivo` e dimensionamento do ícone de anexo para não estourar o botão.