# RelayDesk

Fila local para consultores e pequenos escritórios separarem preparação administrativa da decisão humana. É um protótipo; não há métricas de economia ou clientes comprovados.

## Uso

Abra `index.html` diretamente em navegador moderno, sem servidor ou instalação. Use uma única aba. Carregue os exemplos ou insira uma mensagem fictícia; revise e salve alterações, aprove a resposta ou o evento separadamente e exporte `.eml` ou `.ics`. Nada é enviado ou sincronizado.

A prioridade alta é uma regra para as palavras `urgent` ou `asap`; não há modelo de IA. Um período pode ser extraído apenas no formato `2027-02-01T10:00 to 2027-02-01T11:00 UTC`, ou preenchido manualmente. Datas são UTC. A validação verifica conflitos somente com propostas aprovadas e eventos anteriormente exportados neste estado local, não com uma agenda real.

A aprovação é vinculada à versão e ao conteúdo exato, por tipo de ação; alterações salvas ou rejeição removem aprovações. As transições ficam no armazenamento local com histórico de conteúdo; a interface exibe as últimas 50. Uma ação não é exportada duas vezes na mesma versão, mas versões novas, outras abas, cópias manuais e limpeza de dados podem gerar duplicatas. Se o navegador bloquear o download, ele ainda pode ficar registrado como exportado.

## Limites

O armazenamento do navegador é editável e sem criptografia: use apenas dados sintéticos. Não é autenticação nem auditoria inviolável. Limpar dados apaga histórico; não há sincronização, bloqueio entre abas, cancelamento de evento ou conexão com e-mail/calendário. Não existe servidor HTTP, portanto não há superfície HTTP de CSRF ou DNS rebinding neste aplicativo; comprometimento do navegador ou da máquina está fora do escopo. Os formatos exportados são mínimos; compatibilidade com todos os clientes, cabeçalhos internacionais e linhas longas de calendário não foi validada.

Os testes de regras em `test.js` passaram em sandbox isolado; a interface foi testada no navegador em aprovação, conflito, persistência, invalidação por edição, bloqueio de duplicata e conteúdo dos arquivos exportados, interceptados para inspeção. O desenvolvimento da interface não seguiu ciclos TDD estritos. Veja o README em inglês para detalhes técnicos e arquitetura.
