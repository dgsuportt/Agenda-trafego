# Agenda de Rotina - GitHub Pages

Site estático gerado a partir da agenda em Excel.

## Como publicar no GitHub Pages

1. Crie um repositório no GitHub.
2. Envie os arquivos `index.html`, `style.css`, `script.js` e `tasks.js` para a raiz do repositório.
3. Vá em **Settings > Pages**.
4. Em **Build and deployment**, escolha **Deploy from a branch**.
5. Selecione a branch `main` e a pasta `/root`.
6. Salve e aguarde o GitHub gerar o link.

## Como funciona

- A data de hoje é atualizada automaticamente pelo navegador.
- As tarefas diárias aparecem todos os dias.
- Tarefas semanais aparecem no dia da semana correspondente.
- Tarefas mensais aparecem entre a data inicial e a data limite configuradas.
- Ao marcar uma tarefa como concluída, o status fica salvo no navegador usando `localStorage`.
- Tarefas de datas passadas que não foram marcadas aparecem em vermelho.

## Observação importante

Como é um site estático, os dados ficam salvos apenas no navegador/dispositivo usado. Para sincronizar entre computadores ou celulares, seria necessário usar banco de dados ou integração externa.
