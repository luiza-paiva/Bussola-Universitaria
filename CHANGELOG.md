# Changelog

### Adicionado
- Esqueleto do back-end com FastAPI e rota `/health`.
- Esqueleto do front-end com React (Vite).
- Páginas iniciais: Notícias, Discentes, Grupos de Pesquisa, Grade e Dúvidas.
- Menu de navegação com rotas (React Router).
- Barra de pesquisa no cabeçalho (apenas interface).
- Estilos globais, cabeçalho e rodapé.
- Página de login.
- Carrossel de destaques na página de Notícias com navegação por botões e transição via classes CSS.
- Conteúdo inicial de notícias acadêmicas (PIBIC, TCC, monitoria e Semana Acadêmica) e suporte a ícone de anexo.

### Alterado
- Hierarquia de cores e tipografia em tons de azul e cinza-ardósia para melhor contraste em fundos claros.
- Layout da tela de login para caixa branca centralizada com borda, sombra, maior respiro interno e dimensões responsivas ajustadas.
- Cabeçalho dos cards de Discentes para exibir foto e nome lado a lado.
- Estrutura e estilos do carrossel separados do JSX, controlando o slide ativo pelo CSS.

### Corrigido
- Diferença de largura entre os cards de notícias causada por cards fora do contêiner `.noticias`.
- Sintaxe de transparência na borda de `.botaoArquivo` e dimensionamento do ícone de anexo para não estourar o botão.