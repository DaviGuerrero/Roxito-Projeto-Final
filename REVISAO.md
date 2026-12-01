# Revisão ROXITO

Projeto original preservado. Catálogo compartilhado em catalog.js; validação e normalização do carrinho, limite de 30 por combinação, persistência de observações, remoção no checkout, validação de telefone, link alternativo de WhatsApp e feedback. O checkout não processa pagamentos. Entrega a confirmar. Dados pessoais não são gravados no armazenamento local pelo código.

Ajustes CSS de foco, controles, grid, formulários, movimento reduzido e animações. O empilhamento de cards foi substituído por entradas discretas para evitar sobreposição de controles. Imagens originais preservadas, dimensões e carregamento ajustados. Favicon e metadados adicionados.

Validação: sintaxe JavaScript, parsing CSS, referências locais e IDs HTML, testes unitários de catálogo e normalização. Chromium iniciou, mas bloqueou a navegação por política do ambiente; testes visuais, fluxo completo e GSAP externo não foram concluídos. Recomenda-se testar via servidor HTTP local (python -m http.server 8000) ou GitHub Pages. Não há backend nem confirmação automática de pedidos.
