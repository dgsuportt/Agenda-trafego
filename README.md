# Agenda LIGUE 180 - App PWA com lembrete de folga

## O que foi adicionado
- Escala com P = Presencial, H = Home office e F = Folga.
- Lembrete automático um dia antes da folga.
- Configuração de horário do lembrete em `Configurações`.
- Botão para ativar notificações.
- PWA: pode instalar no celular como aplicativo.

## Como publicar
Suba todos os arquivos no GitHub:
- index.html
- manifest.webmanifest
- sw.js
- README.md
- pasta assets

Depois acesse o site pelo celular e escolha "Adicionar à tela inicial".

## Observação sobre notificações
Em sites estáticos no GitHub Pages, as notificações funcionam melhor quando o app já foi aberto/instalado e o navegador permitiu notificações. Para lembrete 100% garantido mesmo com o celular bloqueado por vários dias, o ideal é integrar com Google Agenda ou Firebase.
