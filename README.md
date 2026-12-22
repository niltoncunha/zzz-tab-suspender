# Suspensor de Abas

Extensão simples (Manifest V3) para Chrome, Edge, Brave e outros navegadores
baseados em Chromium. Suspende automaticamente abas que ficam inativas por
um tempo configurável, substituindo-as por uma página leve que preserva
título, favicon e URL — restaurando com um clique.

## O que ela faz

- Monitora todas as abas abertas e marca quando cada uma foi vista pela
  última vez (ficou em foco).
- A cada 1 minuto, verifica se alguma aba passou do tempo limite de
  inatividade (padrão: 30 min) e a suspende.
- Uma aba suspensa vira uma página quase vazia (sem JS pesado, sem
  processo ativo de renderização da página original) — isso é o que
  libera RAM/CPU.
- Clique em "Restaurar aba" (ou botão da extensão) para recarregar a
  página original na hora.

## O que ela NÃO suspende (por padrão, configurável)

- Aba fixada (pinned)
- Aba tocando áudio/vídeo
- Aba atualmente visível/em foco
- Páginas internas do navegador (chrome://, extensões, nova aba)
- Domínios que você colocar na lista de exceções (ex: mail.google.com)

## Como instalar (modo desenvolvedor)

1. Abra `chrome://extensions` (ou `edge://extensions`).
2. Ative o "Modo do desenvolvedor" (canto superior direito).
3. Clique em "Carregar sem compactação" / "Load unpacked".
4. Selecione a pasta `tab-suspender/`.
5. Pronto — o ícone aparece na barra de extensões.

## Uso

- **Clique no ícone** → liga/desliga a suspensão automática, ou suspende
  a aba atual / todas as abas manualmente.
- **"Configurações avançadas"** → ajusta o tempo de inatividade, as
  exceções (fixadas, áudio, aba ativa) e domínios sempre ignorados.

## Estrutura de arquivos

```
tab-suspender/
├── manifest.json      # configuração da extensão (MV3)
├── background.js      # lógica central: detecção de inatividade e suspensão
├── popup.html/.js      # janela rápida do ícone da barra de ferramentas
├── options.html/.js    # página de configurações completas
├── suspended.html/.js  # página exibida no lugar da aba suspensa
└── icons/              # ícones 16/48/128px
```

## Possíveis evoluções (não implementadas aqui, de propósito — mantido simples)

- Whitelist por padrão de URL (regex), não só domínio.
- Atalho de teclado para suspender/restaurar.
- Estatística de memória economizada.
- Sincronizar configurações entre dispositivos (já usa `chrome.storage.sync`,
  então isso já funciona parcialmente).
- Restaurar automaticamente ao rolar/clicar na página suspensa (hoje é só
  duplo-clique ou botão, para evitar restauração acidental).
