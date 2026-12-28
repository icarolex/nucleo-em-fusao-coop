# Núcleo em Fusão: Robô Azul × Caçadora (online standalone)

um jogo de @icarolex

Jogo cooperativo de desarmar bomba estilo Keep Talking and Nobody
Explodes: o robô azul vê os desafios da bomba infectada e a caçadora
de armadura laranja guia pelo manual no celularzinho. 12 desafios
sorteados por partida (Fácil 3, Normal 4, Difícil 6) mais as peças
carentes (válvula/ventilação/disco) que pedem atenção com contagem
própria, 3 erros explode. Para 2 jogadores online ou no mesmo celular,
com chat de voz.

> Status: pacote standalone pronto e testado localmente com dois
> clientes (28/12/2026, versão com as palavras novas do Quem Fala
> Primeiro e a explosão na derrota). Publicação aprovada pelo Alex;
> falta o push pro GitHub + deploy no Render (feito pelo agente
> principal) e o teste com um amigo fora do Muse.

## Como funciona
Servidor enxuto igual ao dos outros jogos (Pokémon tabuleiro / CCA
Desafio): Node puro, zero dependências. A diferença é que aqui o
servidor é **autoritativo**, igual às actions do espaço do Muse: a
sala (código de 5 letras) guarda a partida inteira, o robô azul
recebe só a bomba, a caçadora recebe só o **manual completo** (os 12
desafios + as 3 peças, sem marca de quais estão na bomba) e cada ação
é validada no servidor (acerto, erro, timer e carentes). A
sinalização do chat de voz (WebRTC) passa pelo servidor; o áudio vai
direto de um aparelho pro outro.

O cliente é o **mesmo código do Muse** (`public/index.html` +
`public/assets/`, sincronizados por `scripts/sync-jogo.sh`): o
index standalone marca `window.__NUCLEO_STANDALONE__` e o cliente
fala com este servidor por HTTP no mesmo domínio
(`POST /api/createRoom`, `joinRoom`, `getRoom`, `startGame`, `act`,
`restartGame`, `setDifficulty`, `sendSignal`, `pollSignals`,
`leaveRoom` — mesmos nomes e formatos das actions). Dentro do Muse,
sem a marca, ele usa as actions do espaço como sempre.

## Link direto da sala (QR)
O QR/link online é
`https://nucleo-em-fusao-coop.onrender.com/entrar?codigo=XXXXX`
e o servidor **serve o próprio jogo**: quem escaneia cai direto na
tela "coloca seu nome e entra" daquela sala, sem menu e sem copiar
código. Quem já está na sala volta direto pro lobby. No lobby
standalone aparecem o QR e o botão **COPIAR LINK DA SALA** (no Muse
isso não aparece). Nome salvo no aparelho; convidado não dobra
(token conhecido volta pro mesmo personagem); terceiro não entra.

- Saúde em `/saude` (`{"ok":true,"salas":N,"jogo":true}`).
- Jogo servido em `/`, `/jogar`, `/entrar?codigo=XXXXX` e `/assets/*`.
- Cache: index `no-store` (celular pega a versão nova), assets com
  hash no nome `immutable` por 1 ano; texto vai com gzip.
- Sala parada há mais de 2h some da memória.
- No GitHub as imagens vão como `<arquivo>.png.b64` / `.webp.b64`
  (base64 em texto, gerado pelo sync), porque o push pelo conector só
  aceita UTF-8 e tem teto de 16 MiB por snapshot — publicar em lotes,
  imagens primeiro e `server.js` por último. O `server.js` decodifica
  o `.b64` ao servir; os binários ficam fora do push.
- Testes: `npm test` (dois clientes HTTP: saúde, jogo servido, sala,
  Fácil, manual completo só pra caçadora, bomba só pro robô, um erro,
  um desarme válido resolvido com bomba + manual, voz, sala cheia,
  código errado, troca de personagem) e `npm run test:link` (dois
  navegadores: anfitrião cria com QR/link, convidado abre o link
  direto, digita o nome, entra, partida começa, bomba × manual).

## Build do itch.io
`npm run itch` gera `itch/nucleo-em-fusao-itch.zip` (index.html na
raiz do ZIP, assets e icon, sem os `.b64`). Como o itch serve o jogo
de outro domínio, o index do ZIP marca `window.__NUCLEO_API__` com
`https://nucleo-em-fusao-coop.onrender.com`: as ações vão pra lá
(o `/api/` do server.js responde CORS + preflight) e o QR/link da
sala aponta pra `<Render>/entrar?codigo=XXXXX`. Sem `__NUCLEO_API__`
o cliente continua relativo `/api` no mesmo domínio (Render/Muse).
Rode o sync antes do `npm run itch` sempre que o jogo mudar.

## Publicar atualização (só com o ok do Alex)
1. Construir o espaço no Muse (o bundle novo sai em `.space-build/`).
2. `scripts/sync-jogo.sh` — copia o jogo pra `public/`, gera os
   `.b64` e embute a lógica atual (`server/src/game.ts`) no
   `server.js`. O sync trava se o bundle parecer versão velha (sem
   as palavras novas, sem a explosão ou sem o transporte standalone).
3. `npm test`, `npm run test:link` e `npm run itch` (ZIP novo).
4. Commit + push no repo `icarolex/nucleo-em-fusao-coop` (o Render
   free redeploya sozinho a partir do GitHub), em lotes se passar do
   teto: imagens `.b64` primeiro, `server.js` por último.
5. Conferir `/saude` (`"jogo":true`), abrir um link
   `/entrar?codigo=` de verdade e jogar uma partida antes de anunciar.

## Grátis e limites do Render free
- R$ 0, sem cartão, igual aos outros jogos.
- Dorme após 15 min sem ninguém jogando; a primeira sala do dia demora
  cerca de 1 min para acordar (depois fica rápido).
- 750 horas grátis/mês por conta (compartilhadas com os outros jogos).
- As salas vivem na memória: se o servidor reiniciar no meio, a sala
  some e é só criar outra.
