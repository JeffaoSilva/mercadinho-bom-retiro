# Roadmap

## Seletor de validade
- [x] Identificar e substituir os três campos nativos de validade por um seletor compartilhado.
- [x] Validar máscara, calendário, navegação, confirmação, cancelamento e limpeza em três tamanhos; seis cenários de formulários, datas históricas e regressões de reposição/teclado com respostas isoladas.
- [x] Receber imagem e aplicar cabeçalho, campo opcional, grade com contornos e botões da referência.
- [ ] Validar em Android físico com teclado: depende do dispositivo do usuário.

## Janelas e teclado virtual
- [x] Identificar componentes compartilhados e câmeras com implementação própria.
- [x] Adaptar janelas à área visível e manter campo ativo, cabeçalho, X e ações acessíveis.
- [x] Validar 28 combinações de janelas/telas, redimensionamento, alternativa sem VisualViewport, orientação, câmeras e regressões de Entrada/Reposição e Entrada Inicial com respostas isoladas.
- [ ] Validação física em Android/Gboard: depende de dispositivo do usuário.

## Preços na reposição
- [x] Corrigir identidade da prateleira, soma do estoque e preço global somente na reposição.
- [x] Validar exemplo obrigatório, variações de preço, históricos e falhas em 13 casos isolados; regressão da Entrada Inicial aprovada.

## Fechamento das janelas
- [x] Identificar implementações e ampliar X/área de toque sem alterar os formulários.
- [x] Bloquear fechamento externo e preservar formulário após falha de entrada inicial.
- [x] Validar toque externo, fechamento explícito e preservação em erros em testes isolados (computador e tablet; seis implementações).

## PIX PagBank — Finalização transacional
- [x] Migration aplicada (compra_id + índice único parcial + RPC + grants)
- [x] Bateria T1–T10 da RPC (todos PASSARAM, rollback integral)
- [x] pagbank-webhook chamando finalizar_venda_pix_pagbank em PAID (testes A–G PASSARAM)
- [ ] Integração com o kiosk/frontend (não iniciada por decisão do usuário)
- [ ] Teste de concorrência real entre transações simultâneas (opcional)

- [x] Kiosk PIX: iniciar-checkout-pix + status-checkout-pix + tela PixPagamento (testes 1-12 OK)
- [ ] Teste real de pagamento PIX Sandbox (pagar QR e confirmar webhook -> venda)

## Histórico e relatórios de conferências
- [x] Preparar página própria, botão no cabeçalho, filtros e relatórios individuais/por período sem inferir dados ausentes; validar com respostas isoladas.
- [x] Ativar consulta das 14 conferências reais, preservando a conferência em andamento existente.
- [x] Captura inicial, eventos imutáveis, ações explicitamente vinculadas e contagem com referência atualizada.
- [x] Autorização administrativa com `user_roles`, provisionamento do administrador atual, suporte a futuros administradores e proteção das finalizadas.
- [x] Validar 11 regras de relatório, 7 cenários de navegação/acesso/paginação, 5 operações de conferência e 14 reposições, com respostas isoladas.
- [x] Verificar no Supabase autorização, políticas e registros existentes sem alterar estoque real; operações de escrita foram testadas com respostas isoladas.
- [ ] Validação em Android físico: depende do dispositivo do usuário.
