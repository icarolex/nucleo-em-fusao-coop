// Núcleo em Fusão: Robô Azul × Caçadora — servidor online standalone
// um jogo de @icarolex
//
// Node puro, ZERO dependências, no padrão dos outros jogos do Alex
// (Pokémon tabuleiro / CCA Desafio), com uma diferença: aqui o servidor
// NÃO é só relay — ele é AUTORITATIVO, igual às actions do espaço do
// Muse. A sala guarda a partida inteira; o robô azul recebe só a bomba
// (desafios públicos), a caçadora recebe só o manual completo (os 12
// desafios + as 3 peças carentes, sem marca de quais estão na bomba),
// e cada ação é validada aqui (acerto, erro, timer e carentes).
// A sinalização do chat de voz (WebRTC) também passa por aqui; o áudio
// vai direto de um aparelho pro outro.
//
// O cliente é o mesmo do Muse (public/, sincronizado por
// scripts/sync-jogo.sh): ele detecta o ambiente pela marca
// window.__NUCLEO_STANDALONE__ no index.html e fala com este servidor
// por HTTP no mesmo domínio (POST /api/<ação>, mesmos nomes e formatos
// das actions: createRoom, joinRoom, getRoom, startGame, act,
// restartGame, setDifficulty, sendSignal, pollSignals, leaveRoom).
//
// Link direto/QR da sala: /entrar?codigo=XXXXX serve o próprio jogo e
// cai direto na tela de nome daquela sala. Saúde em /saude.
// No GitHub as imagens vão como <arquivo>.b64 (base64 em texto, porque
// o push pelo conector só aceita UTF-8); aqui decodifica ao servir.
const http = require('http');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const PORT = process.env.PORT || 3000;
const GAME_DIR = process.env.GAME_DIR || path.join(__dirname, 'public');
// sala parada há mais de 2h some (Render free reinicia e apaga tudo de
// qualquer jeito; quem está jogando mantém a sala viva pelo poll)
const TEMPO_GUARDAR = Number(process.env.SALA_GUARDAR_MS || 2 * 3600 * 1000);
const MAX_BODY = 128 * 1024;

// ===== INÍCIO: LÓGICA DO JOGO (gerado de server/src/game.ts por scripts/sync-jogo.sh — não editar na mão) =====
const game = (() => {
  const module = { exports: {} };
  const exports = module.exports;
var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __hasOwnProp = Object.prototype.hasOwnProperty;
function __accessProp(key) {
  return this[key];
}
var __toCommonJS = (from) => {
  var entry = (__moduleCache ??= new WeakMap).get(from), desc;
  if (entry)
    return entry;
  entry = __defProp({}, "__esModule", { value: true });
  if (from && typeof from === "object" || typeof from === "function") {
    for (var key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(entry, key))
        __defProp(entry, key, {
          get: __accessProp.bind(from, key),
          enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable
        });
  }
  __moduleCache.set(from, entry);
  return entry;
};
var __moduleCache;
var __returnValue = (v) => v;
function __exportSetter(name, newValue) {
  this[name] = __returnValue.bind(null, newValue);
}
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, {
      get: all[name],
      enumerable: true,
      configurable: true,
      set: __exportSetter.bind(all, name)
    });
};

// ../ts-spaces/nucleo-em-fusao-mega-man-x-samus/server/src/game.ts
var exports_game = {};
__export(exports_game, {
  BUTTON_COLORS: () => BUTTON_COLORS,
  BUTTON_WORDS: () => BUTTON_WORDS,
  DIFFICULTIES: () => DIFFICULTIES,
  DISCO_POSICOES: () => DISCO_POSICOES,
  LUZ_CORES: () => LUZ_CORES,
  LUZ_STAGE_LEN: () => LUZ_STAGE_LEN,
  MODULE_LABELS: () => MODULE_LABELS,
  MORSE_CODE: () => MORSE_CODE,
  MORSE_WORDS: () => MORSE_WORDS,
  NEEDY_COUNT: () => NEEDY_COUNT,
  PALAVRA_BOTOES: () => PALAVRA_BOTOES,
  PALAVRA_DISPLAY: () => PALAVRA_DISPLAY,
  POSICAO_NOMES: () => POSICAO_NOMES,
  SENHA_WORDS: () => SENHA_WORDS,
  SYMBOLS: () => SYMBOLS,
  VALVULA_PERGUNTAS: () => VALVULA_PERGUNTAS,
  applyAct: () => applyAct,
  buttonMode: () => buttonMode,
  buttonRulesText: () => buttonRulesText,
  createMatch: () => createMatch,
  formatFreq: () => formatFreq,
  manualNeedy: () => manualNeedy,
  manualSection: () => manualSection,
  megaView: () => megaView,
  memoryRuleText: () => memoryRuleText,
  morsePattern: () => morsePattern,
  palavrasAnswer: () => palavrasAnswer,
  publicModule: () => publicModule,
  publicNeedy: () => publicNeedy,
  samusView: () => samusView,
  serialTemVogal: () => serialTemVogal,
  settleNeedy: () => settleNeedy,
  symbolName: () => symbolName,
  wireAnswer: () => wireAnswer,
  wireProtocolParams: () => wireProtocolParams,
  wireRulesText: () => wireRulesText
});
module.exports = __toCommonJS(exports_game);
var DIFFICULTIES = {
  facil: { label: "Fácil", modules: 3, seconds: 300 },
  normal: { label: "Normal", modules: 4, seconds: 300 },
  dificil: { label: "Difícil", modules: 6, seconds: 240 }
};
var MODULE_LABELS = {
  fios: "Fios de Energia",
  botao: "Botão do E-Tank",
  simbolos: "Sequência de Símbolos",
  morse: "Código Morse",
  labirinto: "Labirinto Morph Ball",
  memoria: "Memória do Visor",
  senha: "Senha de Letras",
  palavras: "Quem Fala Primeiro",
  teclado: "Teclado Numérico",
  relogio: "Relógio do Núcleo",
  interruptores: "Interruptores",
  luzes: "Sequência de Luzes",
  valvula: "Válvula de Pressão",
  ventilacao: "Ventilação do Núcleo",
  disco: "Disco Giratório"
};
var ALL_MODULES = [
  "fios",
  "botao",
  "simbolos",
  "morse",
  "labirinto",
  "memoria",
  "senha",
  "palavras",
  "teclado",
  "relogio",
  "interruptores",
  "luzes"
];
var ALL_NEEDY = ["valvula", "ventilacao", "disco"];
var NEEDY_COUNT = { facil: 0, normal: 1, dificil: 2 };
var pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
function shuffle(rng, arr) {
  const a = [...arr];
  for (let i = a.length - 1;i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = a[i];
    a[i] = a[j];
    a[j] = tmp;
  }
  return a;
}
var randInt = (rng, min, max) => min + Math.floor(rng() * (max - min + 1));
var WIRE_PROTOCOLS = [
  { a: "vermelho", b: "azul", c: "amarelo", d: "preto", e: "branco" },
  { a: "azul", b: "vermelho", c: "verde", d: "amarelo", e: "preto" },
  { a: "amarelo", b: "verde", c: "vermelho", d: "branco", e: "azul" }
];
function wireProtocolParams(protocol) {
  return WIRE_PROTOCOLS[protocol % WIRE_PROTOCOLS.length];
}
function wireAnswer(wires, serial, protocol) {
  const p = wireProtocolParams(protocol);
  const lastDigit = Number(serial.slice(-1));
  const odd = lastDigit % 2 === 1;
  const count = (c) => wires.filter((w) => w === c).length;
  const lastIndexOf = (c) => wires.lastIndexOf(c);
  const n = wires.length;
  if (n === 4) {
    if (count(p.a) > 1 && odd)
      return lastIndexOf(p.a);
    if (wires[n - 1] === p.c && count(p.a) === 0)
      return 0;
    if (count(p.b) === 1)
      return 0;
    if (count(p.c) > 1)
      return n - 1;
    return 1;
  }
  if (n === 5) {
    if (wires[n - 1] === p.d && odd)
      return 3;
    if (count(p.a) === 1 && count(p.c) > 1)
      return 0;
    if (count(p.d) === 0)
      return 1;
    if (count(p.c) === 1)
      return 0;
    return 1;
  }
  if (count(p.c) === 0 && odd)
    return 2;
  if (count(p.c) === 1 && count(p.e) > 1)
    return 3;
  if (count(p.a) === 0)
    return n - 1;
  return 3;
}
function wireRulesText(protocol) {
  const p = wireProtocolParams(protocol);
  return [
    {
      count: 4,
      lines: [
        `Mais de um fio ${p.a} + último dígito ímpar → corte o último fio ${p.a}.`,
        `Último fio ${p.c} e nenhum ${p.a} → corte o fio 1.`,
        `Exatamente um fio ${p.b} → corte o fio 1.`,
        `Mais de um fio ${p.c} → corte o último fio.`,
        `Senão → corte o fio 2.`
      ]
    },
    {
      count: 5,
      lines: [
        `Último fio ${p.d} + último dígito ímpar → corte o fio 4.`,
        `Um fio ${p.a} e mais de um ${p.c} → corte o fio 1.`,
        `Nenhum fio ${p.d} → corte o fio 2.`,
        `Exatamente um fio ${p.c} → corte o fio 1.`,
        `Senão → corte o fio 2.`
      ]
    },
    {
      count: 6,
      lines: [
        `Nenhum fio ${p.c} + último dígito ímpar → corte o fio 3.`,
        `Um fio ${p.c} e mais de um ${p.e} → corte o fio 4.`,
        `Nenhum fio ${p.a} → corte o último fio.`,
        `Senão → corte o fio 4.`
      ]
    }
  ];
}
var BUTTON_WORDS = ["DESARMAR", "SEGURAR", "SOLTAR", "RECARREGAR", "ATIVAR"];
var BUTTON_COLORS = ["azul", "vermelho", "amarelo", "branco", "verde"];
function buttonMode(mod, serial) {
  if (mod.word === "RECARREGAR")
    return "tap";
  const p = mod.protocol;
  const lastDigit = Number(serial.slice(-1));
  if (mod.color === p.c1 && mod.word === p.w1)
    return "tap";
  if (mod.word === p.w2 && lastDigit % 2 === 0)
    return "tap";
  if (mod.color === p.c2)
    return "hold";
  if (mod.word === p.w3)
    return "tap";
  return "hold";
}
function buttonRulesText(mod) {
  const p = mod.protocol;
  return [
    `RECARREGAR → aperte.`,
    `Botão ${p.c1} + ${p.w1} → aperte.`,
    `${p.w2} + último dígito par → aperte.`,
    `Botão ${p.c2} → segure.`,
    `${p.w3} → aperte.`,
    `Senão → segure.`,
    `Segurando: solte no número da faixa.`
  ];
}
var SYMBOLS = [
  { id: "estrela", name: "Estrela" },
  { id: "espiral", name: "Espiral" },
  { id: "triangulo", name: "Triângulo" },
  { id: "lua", name: "Lua" },
  { id: "sol", name: "Sol" },
  { id: "raio", name: "Raio" },
  { id: "chama", name: "Chama" },
  { id: "gota", name: "Gota" },
  { id: "coroa", name: "Coroa" },
  { id: "diamante", name: "Diamante" },
  { id: "espada", name: "Espada" },
  { id: "escudo", name: "Escudo" },
  { id: "folha", name: "Folha" },
  { id: "anel", name: "Anel" }
];
var symbolName = (id) => SYMBOLS.find((s) => s.id === id)?.name ?? id;
var MORSE_CODE = {
  A: ".-",
  B: "-...",
  C: "-.-.",
  D: "-..",
  E: ".",
  F: "..-.",
  G: "--.",
  H: "....",
  I: "..",
  J: ".---",
  K: "-.-",
  L: ".-..",
  M: "--",
  N: "-.",
  O: "---",
  P: ".--.",
  Q: "--.-",
  R: ".-.",
  S: "...",
  T: "-",
  U: "..-",
  V: "...-",
  W: ".--",
  X: "-..-",
  Y: "-.--",
  Z: "--.."
};
var MORSE_WORDS = [
  "NUCLEO",
  "METROID",
  "WILY",
  "SAMUS",
  "MEGA",
  "CHOZO",
  "ZEBES",
  "LIGHT",
  "FUSAO",
  "ENERGIA",
  "VISOR",
  "CANHAO",
  "TANQUE",
  "MORPH",
  "PIRATA",
  "ROBOT"
];
var morsePattern = (word) => word.split("").map((ch) => MORSE_CODE[ch] ?? "").join(" ");
var formatFreq = (freq) => (freq / 1000).toFixed(3).replace(".", ",");
function createWires(rng) {
  const count = randInt(rng, 4, 6);
  const colors = ["vermelho", "azul", "amarelo", "preto", "branco", "verde"];
  const wires = Array.from({ length: count }, () => pick(rng, colors));
  return { type: "fios", solved: false, wires, cutIndex: null, protocol: randInt(rng, 0, 2) };
}
function createButton(rng) {
  const words = shuffle(rng, BUTTON_WORDS.filter((w) => w !== "RECARREGAR"));
  const colors = shuffle(rng, [...BUTTON_COLORS]);
  const protocol = {
    c1: colors[0],
    w1: words[0],
    w2: words[1],
    c2: colors[1],
    w3: words[2]
  };
  const digits = shuffle(rng, [1, 2, 3, 4, 5]);
  const stripDigits = {};
  BUTTON_COLORS.forEach((c, i) => {
    stripDigits[c] = digits[i];
  });
  return {
    type: "botao",
    solved: false,
    color: pick(rng, BUTTON_COLORS),
    word: pick(rng, BUTTON_WORDS),
    stripColor: pick(rng, BUTTON_COLORS),
    protocol,
    stripDigits
  };
}
function createSymbols(rng) {
  const ids = SYMBOLS.map((s) => s.id);
  let columns = [];
  let shown = [];
  for (let attempt = 0;attempt < 200; attempt++) {
    columns = Array.from({ length: 6 }, () => shuffle(rng, ids).slice(0, 7));
    const col = pick(rng, columns);
    shown = shuffle(rng, col).slice(0, 4);
    const containing = columns.filter((c) => shown.every((s) => c.includes(s)));
    if (containing.length === 1)
      break;
  }
  return { type: "simbolos", solved: false, shown: shuffle(rng, shown), pressed: [], columns };
}
function createMorse(rng) {
  const freqs = shuffle(rng, Array.from({ length: 19 }, (_, i) => 3505 + i * 5)).slice(0, MORSE_WORDS.length);
  const table = MORSE_WORDS.map((word, i) => ({ word, freq: freqs[i] }));
  const chosen = pick(rng, table);
  return {
    type: "morse",
    solved: false,
    pattern: morsePattern(chosen.word),
    word: chosen.word,
    freq: chosen.freq,
    table: shuffle(rng, table)
  };
}
function createMaze(rng) {
  const size = 6;
  const vWalls = Array.from({ length: size }, () => Array(size - 1).fill(true));
  const hWalls = Array.from({ length: size - 1 }, () => Array(size).fill(true));
  const visited = Array.from({ length: size }, () => Array(size).fill(false));
  const stack = [{ x: 0, y: 0 }];
  visited[0][0] = true;
  while (stack.length) {
    const cur = stack[stack.length - 1];
    const neighbors = [];
    const dirs = [
      { x: cur.x + 1, y: cur.y, dir: "R" },
      { x: cur.x - 1, y: cur.y, dir: "L" },
      { x: cur.x, y: cur.y + 1, dir: "D" },
      { x: cur.x, y: cur.y - 1, dir: "U" }
    ];
    for (const d of dirs) {
      if (d.x >= 0 && d.x < size && d.y >= 0 && d.y < size && !visited[d.y][d.x]) {
        neighbors.push(d);
      }
    }
    if (!neighbors.length) {
      stack.pop();
      continue;
    }
    const next = pick(rng, neighbors);
    if (next.dir === "R")
      vWalls[cur.y][cur.x] = false;
    if (next.dir === "L")
      vWalls[cur.y][cur.x - 1] = false;
    if (next.dir === "D")
      hWalls[cur.y][cur.x] = false;
    if (next.dir === "U")
      hWalls[cur.y - 1][cur.x] = false;
    visited[next.y][next.x] = true;
    stack.push({ x: next.x, y: next.y });
  }
  const start = { x: randInt(rng, 0, size - 1), y: randInt(rng, 0, size - 1) };
  const dist = Array.from({ length: size }, () => Array(size).fill(-1));
  const queue = [start];
  dist[start.y][start.x] = 0;
  let goal = start;
  while (queue.length) {
    const cur = queue.shift();
    const d = dist[cur.y][cur.x];
    if (d > dist[goal.y][goal.x])
      goal = cur;
    const moves = [
      { x: cur.x + 1, y: cur.y, wall: cur.x < size - 1 ? vWalls[cur.y][cur.x] : true },
      { x: cur.x - 1, y: cur.y, wall: cur.x > 0 ? vWalls[cur.y][cur.x - 1] : true },
      { x: cur.x, y: cur.y + 1, wall: cur.y < size - 1 ? hWalls[cur.y][cur.x] : true },
      { x: cur.x, y: cur.y - 1, wall: cur.y > 0 ? hWalls[cur.y - 1][cur.x] : true }
    ];
    for (const m of moves) {
      if (!m.wall && dist[m.y][m.x] === -1) {
        dist[m.y][m.x] = d + 1;
        queue.push({ x: m.x, y: m.y });
      }
    }
  }
  return { type: "labirinto", solved: false, size, pos: { ...start }, goal, vWalls, hWalls };
}
function createMemory(rng) {
  const rules = [];
  for (let stage = 0;stage < 4; stage++) {
    const row = [];
    for (let display = 0;display < 4; display++) {
      if (stage === 0) {
        row.push({ kind: "position", value: randInt(rng, 1, 4) });
      } else {
        const options = [
          { kind: "label", value: randInt(rng, 1, 4) },
          { kind: "position", value: randInt(rng, 1, 4) },
          { kind: "sameLabel", stage: randInt(rng, 0, stage - 1) },
          { kind: "samePosition", stage: randInt(rng, 0, stage - 1) }
        ];
        row.push(pick(rng, options));
      }
    }
    rules.push(row);
  }
  return {
    type: "memoria",
    solved: false,
    stage: 0,
    display: randInt(rng, 1, 4),
    labels: shuffle(rng, [1, 2, 3, 4]),
    history: [],
    rules
  };
}
var SENHA_WORDS = [
  "BOMBA",
  "FUSAO",
  "VISOR",
  "LASER",
  "MORPH",
  "CHOZO",
  "ZEBES",
  "RADAR",
  "SONAR",
  "CHAVE",
  "PORTA",
  "NIVEL",
  "FORCA",
  "PODER"
];
function createSenha(rng) {
  const word = pick(rng, SENHA_WORDS);
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
  let options = [];
  for (let attempt = 0;attempt < 200; attempt++) {
    options = word.split("").map((ch) => shuffle(rng, [ch, ...shuffle(rng, letters.filter((l) => l !== ch)).slice(0, 5)]));
    const formable = SENHA_WORDS.filter((w) => w.split("").every((ch, i) => options[i].includes(ch)));
    if (formable.length === 1)
      break;
  }
  const indices = options.map((o) => randInt(rng, 0, o.length - 1));
  if (indices.map((ix, i) => options[i][ix]).join("") === word) {
    indices[0] = (indices[0] + 1) % 6;
  }
  return { type: "senha", solved: false, options, indices, word, words: [...SENHA_WORDS] };
}
var PALAVRA_DISPLAY = [
  "AGORA",
  "DEPOIS",
  "ESPERA",
  "TALVEZ",
  "CERTO",
  "ERRADO",
  "ESCUTA",
  "OLHA",
  "PARA",
  "VAI",
  "SIM",
  "NÃO"
];
var PALAVRA_BOTOES = [
  "BOMBA",
  "LASER",
  "ROBÔ",
  "CHAVE",
  "PORTA",
  "RADAR",
  "VISOR",
  "TANQUE",
  "CANHÃO",
  "NÚCLEO",
  "ESTRELA",
  "PLANETA",
  "FOGUETE",
  "ESCUDO"
];
var POSICAO_NOMES = [
  "cima esquerda",
  "cima direita",
  "meio esquerda",
  "meio direita",
  "baixo esquerda",
  "baixo direita"
];
function rollPalavras(rng, mod) {
  mod.display = pick(rng, PALAVRA_DISPLAY);
  const readPos = mod.displayMap[mod.display];
  const readWord = pick(rng, PALAVRA_BOTOES);
  const others = shuffle(rng, PALAVRA_BOTOES.filter((w) => w !== readWord)).slice(0, 5);
  const list = mod.lists[readWord];
  if (!others.some((w) => list.includes(w)))
    others[0] = list[0];
  const buttons = [...others];
  buttons.splice(readPos, 0, readWord);
  mod.buttons = buttons;
}
function palavrasAnswer(mod) {
  const readPos = mod.displayMap[mod.display];
  const readWord = mod.buttons[readPos];
  const list = mod.lists[readWord];
  return list.find((w) => mod.buttons.includes(w));
}
function createPalavras(rng) {
  const displayMap = {};
  for (const w of PALAVRA_DISPLAY)
    displayMap[w] = randInt(rng, 0, 5);
  const lists = {};
  for (const w of PALAVRA_BOTOES) {
    lists[w] = shuffle(rng, PALAVRA_BOTOES.filter((x) => x !== w)).slice(0, 7);
  }
  const mod = {
    type: "palavras",
    solved: false,
    stage: 0,
    display: "",
    buttons: [],
    displayMap,
    lists
  };
  rollPalavras(rng, mod);
  return mod;
}
function createTeclado(rng) {
  const digits = [randInt(rng, 1, 9), randInt(rng, 0, 9), randInt(rng, 0, 9), randInt(rng, 0, 9)];
  const [a, b, c, d] = digits;
  const pool = [
    { text: "Some o 1º e o 2º dígito do visor e fique só com a unidade.", value: (a + b) % 10 },
    { text: "Some o 3º e o 4º dígito do visor e fique só com a unidade.", value: (c + d) % 10 },
    { text: "Some os 4 dígitos do visor e fique só com a unidade.", value: (a + b + c + d) % 10 },
    { text: "O maior dígito do visor.", value: Math.max(a, b, c, d) },
    { text: "O menor dígito do visor.", value: Math.min(a, b, c, d) },
    { text: "Quantos dígitos pares tem no visor.", value: digits.filter((x) => x % 2 === 0).length },
    { text: "Quantos dígitos ímpares tem no visor.", value: digits.filter((x) => x % 2 === 1).length },
    { text: "A diferença entre o 1º e o último dígito (maior menos menor).", value: Math.abs(a - d) },
    { text: "O 2º dígito do visor mais 3, só a unidade.", value: (b + 3) % 10 },
    { text: "O 3º dígito do visor mais 5, só a unidade.", value: (c + 5) % 10 }
  ];
  const rules = shuffle(rng, pool).slice(0, 3);
  return {
    type: "teclado",
    solved: false,
    display: digits.join(""),
    rules: rules.map((r) => r.text),
    answer: rules.map((r) => r.value).join("")
  };
}
function serialDigits(serial) {
  const part = serial.split("-")[1] ?? "1000";
  const digs = part.split("").map(Number);
  return [digs[0] ?? 1, digs[1] ?? 0, digs[2] ?? 0, digs[3] ?? 0];
}
function createRelogio(rng, serial) {
  const [d1, d2, d3, d4] = serialDigits(serial);
  const hourPool = [
    { text: "Hora: some os dois primeiros dígitos do serial. Se passar de 12, tire 12.", value: (d1 + d2 - 1) % 12 + 1 },
    { text: "Hora: o último dígito do serial mais 2. Se passar de 12, tire 12.", value: (d4 + 2 - 1) % 12 + 1 },
    { text: "Hora: some os 4 dígitos do serial e tire 12 até ficar entre 1 e 12.", value: (d1 + d2 + d3 + d4 - 1) % 12 + 1 },
    { text: "Hora: o primeiro dígito do serial vezes 2. Se passar de 12, tire 12.", value: (d1 * 2 - 1) % 12 + 1 }
  ];
  const minutePool = [
    { text: "Minutos: o último dígito do serial vezes 5.", value: d4 * 5 % 60 },
    { text: "Minutos: o terceiro dígito do serial vezes 5.", value: d3 * 5 % 60 },
    { text: "Minutos: some o primeiro e o último dígito do serial e multiplique por 5. Se passar de 55, tire 60.", value: (d1 + d4) * 5 % 60 },
    { text: "Minutos: o segundo dígito do serial vezes 10. Se passar de 50, tire 60.", value: d2 * 10 % 60 }
  ];
  const h = pick(rng, hourPool);
  const m = pick(rng, minutePool);
  const hour = randInt(rng, 1, 12);
  let minute = randInt(rng, 0, 11) * 5;
  if (hour === h.value && minute === m.value)
    minute = (minute + 5) % 60;
  return {
    type: "relogio",
    solved: false,
    hour,
    minute,
    rules: [h.text, m.text],
    targetHour: h.value,
    targetMinute: m.value
  };
}
function createInterruptores(rng, serial) {
  const table = Array.from({ length: 10 }, () => Array.from({ length: 6 }, () => rng() < 0.5));
  const target = [...table[Number(serial.slice(-1))]];
  const states = Array.from({ length: 6 }, () => rng() < 0.5);
  if (states.every((s, i) => s === target[i]))
    states[0] = !states[0];
  return { type: "interruptores", solved: false, states, table, target };
}
var LUZ_CORES = ["azul", "laranja", "verde", "amarelo"];
var LUZ_STAGE_LEN = [2, 3, 4];
function serialTemVogal(serial) {
  return /[AEU]/.test(serial.split("-")[0] ?? "");
}
function createLuzes(rng) {
  const perm = () => {
    const p = shuffle(rng, [...LUZ_CORES]);
    const rec = {};
    LUZ_CORES.forEach((c, i) => {
      rec[c] = p[i];
    });
    return rec;
  };
  const vogal = perm();
  let semVogal = perm();
  if (LUZ_CORES.every((c) => vogal[c] === semVogal[c]))
    semVogal = perm();
  return {
    type: "luzes",
    solved: false,
    sequence: Array.from({ length: 4 }, () => pick(rng, LUZ_CORES)),
    stage: 0,
    progress: 0,
    maps: { vogal, semVogal }
  };
}
var CREATORS = {
  fios: createWires,
  botao: createButton,
  simbolos: createSymbols,
  morse: createMorse,
  labirinto: createMaze,
  memoria: createMemory,
  senha: createSenha,
  palavras: createPalavras,
  teclado: createTeclado,
  relogio: createRelogio,
  interruptores: createInterruptores,
  luzes: createLuzes
};
var NEEDY_WINDOW = { valvula: 40000, ventilacao: 35000, disco: 45000 };
function needyBase(rng, type, difficulty, now, index) {
  const windowMs = Math.round(NEEDY_WINDOW[type] * (difficulty === "dificil" ? 0.85 : 1));
  const firstDelay = difficulty === "dificil" ? randInt(rng, 30000, 45000) : randInt(rng, 35000, 55000);
  return { state: "dormindo", nextAt: now + firstDelay + index * 20000, deadlineAt: null, windowMs };
}
var VALVULA_PERGUNTAS = [
  "LIBERAR PRESSÃO?",
  "ABRIR A VÁLVULA?",
  "VENTILAR O GÁS?",
  "DETONAR AGORA?",
  "SOLTAR O VAPOR?",
  "FECHAR A VÁLVULA?",
  "ESVAZIAR O TANQUE?",
  "LIBERAR O NÚCLEO?"
];
function createValvula(rng, difficulty, now, index) {
  const shuffled = shuffle(rng, [...VALVULA_PERGUNTAS]);
  const naoCount = randInt(rng, 2, 3);
  const answers = {};
  shuffled.forEach((q, i) => {
    answers[q] = i >= naoCount;
  });
  return { type: "valvula", ...needyBase(rng, "valvula", difficulty, now, index), question: null, answers };
}
function createVentilacao(rng, difficulty, now, index) {
  const azulSegura = rng() < 0.5;
  return {
    type: "ventilacao",
    ...needyBase(rng, "ventilacao", difficulty, now, index),
    light: null,
    taps: 0,
    modeByLight: {
      azul: azulSegura ? "segurar" : "apertar",
      laranja: azulSegura ? "apertar" : "segurar"
    }
  };
}
var DISCO_POSICOES = ["CIMA", "DIREITA", "BAIXO", "ESQUERDA"];
function createDisco(rng, difficulty, now, index) {
  const patterns = [];
  for (let mask = 0;mask < 16; mask++) {
    patterns.push([0, 1, 2, 3].map((bit) => (mask & 1 << bit) !== 0));
  }
  const table = shuffle(rng, patterns).slice(0, 8).map((lights) => ({
    lights,
    position: randInt(rng, 0, 3)
  }));
  return {
    type: "disco",
    ...needyBase(rng, "disco", difficulty, now, index),
    lights: null,
    position: randInt(rng, 0, 3),
    target: null,
    table
  };
}
var NEEDY_CREATORS = {
  valvula: createValvula,
  ventilacao: createVentilacao,
  disco: createDisco
};
function createMatch(difficulty, rng = Math.random, now = Date.now()) {
  const conf = DIFFICULTIES[difficulty];
  const pool = difficulty === "dificil" ? ALL_MODULES : ALL_MODULES.filter((t) => t !== "morse");
  const types = shuffle(rng, [...pool]).slice(0, conf.modules);
  const letters = "ABCDEFGHJKMNPQRSTUVWXYZ";
  const serial = `${pick(rng, letters.split(""))}${pick(rng, letters.split(""))}${pick(rng, letters.split(""))}-${randInt(rng, 1000, 9999)}`;
  const needyTypes = shuffle(rng, [...ALL_NEEDY]).slice(0, NEEDY_COUNT[difficulty]);
  return {
    difficulty,
    serial,
    durationMs: conf.seconds * 1000,
    modules: types.map((t) => CREATORS[t](rng, serial)),
    needies: needyTypes.map((t, i) => NEEDY_CREATORS[t](rng, difficulty, now, i)),
    manualModules: ALL_MODULES.filter((t) => !types.includes(t)).map((t) => CREATORS[t](rng, serial)),
    manualNeedies: ALL_NEEDY.filter((t) => !needyTypes.includes(t)).map((t, i) => NEEDY_CREATORS[t](rng, difficulty, now, i)),
    strikes: 0,
    status: "playing",
    loseReason: null,
    finishedRemainingMs: null
  };
}
function timerDigits(remainingMs) {
  const totalSec = Math.max(0, Math.ceil(remainingMs / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}${String(s).padStart(2, "0")}`;
}
function activateNeedy(n, now, rng) {
  n.state = "pedindo";
  n.deadlineAt = now + n.windowMs;
  if (n.type === "valvula") {
    n.question = pick(rng, VALVULA_PERGUNTAS);
  } else if (n.type === "ventilacao") {
    n.light = rng() < 0.5 ? "azul" : "laranja";
    n.taps = 0;
  } else {
    const row = pick(rng, n.table);
    n.lights = [...row.lights];
    n.target = row.position;
  }
}
function sleepNeedy(n, now, rng) {
  n.state = "dormindo";
  n.deadlineAt = null;
  n.nextAt = now + randInt(rng, 45000, 75000);
  if (n.type === "valvula")
    n.question = null;
  else if (n.type === "ventilacao") {
    n.light = null;
    n.taps = 0;
  } else {
    n.lights = null;
    n.target = null;
  }
}
function settleNeedy(match, now = Date.now(), rng = Math.random, remainingMs = null) {
  if (match.status !== "playing" || !match.needies)
    return false;
  let changed = false;
  for (const n of match.needies) {
    if (n.state === "dormindo" && now >= n.nextAt) {
      activateNeedy(n, now, rng);
      changed = true;
    } else if (n.state === "pedindo" && n.deadlineAt !== null && now > n.deadlineAt) {
      match.strikes += 1;
      changed = true;
      sleepNeedy(n, now, rng);
      if (match.strikes >= 3) {
        match.status = "lost";
        match.loseReason = "erros";
        match.finishedRemainingMs = remainingMs;
      }
    }
  }
  return changed;
}
function applyAct(match, moduleType, act, remainingMs, rng = Math.random, now = Date.now()) {
  if (match.status !== "playing")
    return "ignored";
  settleNeedy(match, now, rng, remainingMs);
  if (match.status !== "playing")
    return "ignored";
  let result = "ignored";
  const needy = (match.needies ?? []).find((n) => n.type === moduleType);
  if (needy) {
    if (needy.type === "valvula" && act.kind === "answerValve" && needy.state === "pedindo" && needy.question) {
      result = act.sim === needy.answers[needy.question] ? "progress" : "strike";
      sleepNeedy(needy, now, rng);
    } else if (needy.type === "ventilacao" && needy.state === "pedindo" && needy.light) {
      const mode = needy.modeByLight[needy.light];
      if (act.kind === "ventTap") {
        if (mode === "apertar") {
          needy.taps += 1;
          if (needy.taps >= 5) {
            result = "progress";
            sleepNeedy(needy, now, rng);
          } else {
            result = "progress";
          }
        } else {
          result = "strike";
          sleepNeedy(needy, now, rng);
        }
      } else if (act.kind === "ventHold") {
        if (mode === "segurar") {
          if (act.heldMs >= 2400) {
            result = "progress";
            sleepNeedy(needy, now, rng);
          }
        } else if (act.heldMs >= 400) {
          result = "strike";
          sleepNeedy(needy, now, rng);
        }
      }
    } else if (needy.type === "disco" && act.kind === "rotateDisco") {
      needy.position = (needy.position + act.dir + 4) % 4;
      result = "progress";
    } else if (needy.type === "disco" && act.kind === "confirmDisco" && needy.state === "pedindo") {
      result = needy.position === needy.target ? "progress" : "strike";
      sleepNeedy(needy, now, rng);
    }
    if (result === "strike") {
      match.strikes += 1;
      if (match.strikes >= 3) {
        match.status = "lost";
        match.loseReason = "erros";
        match.finishedRemainingMs = Math.max(0, remainingMs);
      }
    }
    return result;
  }
  const mod = match.modules.find((m) => m.type === moduleType);
  if (!mod || mod.solved)
    return "ignored";
  if (mod.type === "fios" && act.kind === "cut") {
    if (act.index < 0 || act.index >= mod.wires.length)
      return "ignored";
    mod.cutIndex = act.index;
    result = act.index === wireAnswer(mod.wires, match.serial, mod.protocol) ? "solved" : "strike";
    if (result === "solved")
      mod.solved = true;
  } else if (mod.type === "botao" && act.kind === "release") {
    const mode = buttonMode(mod, match.serial);
    if (mode === "tap") {
      result = "solved";
    } else if (act.heldMs < 450) {
      result = "strike";
    } else {
      const target = String(mod.stripDigits[mod.stripColor] ?? -1);
      const ok = timerDigits(remainingMs).includes(target) || timerDigits(remainingMs + 800).includes(target);
      result = ok ? "solved" : "strike";
    }
    if (result === "solved")
      mod.solved = true;
  } else if (mod.type === "simbolos" && act.kind === "pressSymbol") {
    const column = mod.columns.find((c) => mod.shown.every((s) => c.includes(s))) ?? [];
    const order = column.filter((s) => mod.shown.includes(s));
    const expected = order[mod.pressed.length];
    if (act.symbol === expected) {
      mod.pressed.push(act.symbol);
      if (mod.pressed.length === order.length) {
        mod.solved = true;
        result = "solved";
      } else {
        result = "progress";
      }
    } else {
      mod.pressed = [];
      result = "strike";
    }
  } else if (mod.type === "morse" && act.kind === "transmit") {
    result = act.freq === mod.freq ? "solved" : "strike";
    if (result === "solved")
      mod.solved = true;
  } else if (mod.type === "labirinto" && act.kind === "move") {
    const { x, y } = mod.pos;
    let wall = true;
    let nx = x;
    let ny = y;
    if (act.dir === "right") {
      wall = x >= mod.size - 1 || mod.vWalls[y][x];
      nx = x + 1;
    }
    if (act.dir === "left") {
      wall = x <= 0 || mod.vWalls[y][x - 1];
      nx = x - 1;
    }
    if (act.dir === "down") {
      wall = y >= mod.size - 1 || mod.hWalls[y][x];
      ny = y + 1;
    }
    if (act.dir === "up") {
      wall = y <= 0 || mod.hWalls[y - 1][x];
      ny = y - 1;
    }
    if (wall) {
      result = "strike";
    } else {
      mod.pos = { x: nx, y: ny };
      if (nx === mod.goal.x && ny === mod.goal.y) {
        mod.solved = true;
        result = "solved";
      } else {
        result = "progress";
      }
    }
  } else if (mod.type === "memoria" && act.kind === "pressMemory") {
    const rule = mod.rules[mod.stage][mod.display - 1];
    let required = -1;
    if (rule.kind === "position")
      required = rule.value;
    else if (rule.kind === "label")
      required = mod.labels.indexOf(rule.value) + 1;
    else if (rule.kind === "samePosition")
      required = mod.history[rule.stage].position;
    else if (rule.kind === "sameLabel") {
      const label = mod.history[rule.stage].label;
      required = mod.labels.indexOf(label) + 1;
    }
    if (act.position === required) {
      mod.history.push({ position: act.position, label: mod.labels[act.position - 1] });
      if (mod.stage === 3) {
        mod.solved = true;
        result = "solved";
      } else {
        mod.stage += 1;
        mod.display = randInt(rng, 1, 4);
        mod.labels = shuffle(rng, [1, 2, 3, 4]);
        result = "progress";
      }
    } else {
      mod.stage = 0;
      mod.history = [];
      mod.display = randInt(rng, 1, 4);
      mod.labels = shuffle(rng, [1, 2, 3, 4]);
      result = "strike";
    }
  } else if (mod.type === "senha" && act.kind === "cycleSenha") {
    const opts = mod.options[act.wheel];
    if (opts) {
      const cur = mod.indices[act.wheel];
      mod.indices[act.wheel] = (cur + act.dir + opts.length) % opts.length;
      result = "progress";
    }
  } else if (mod.type === "senha" && act.kind === "submitSenha") {
    const formed = mod.indices.map((ix, i) => mod.options[i][ix]).join("");
    result = formed === mod.word ? "solved" : "strike";
    if (result === "solved")
      mod.solved = true;
  } else if (mod.type === "palavras" && act.kind === "pressWord") {
    if (mod.buttons[act.index] === palavrasAnswer(mod)) {
      if (mod.stage === 2) {
        mod.solved = true;
        result = "solved";
      } else {
        mod.stage += 1;
        rollPalavras(rng, mod);
        result = "progress";
      }
    } else {
      result = "strike";
    }
  } else if (mod.type === "teclado" && act.kind === "submitCode") {
    result = act.code === mod.answer ? "solved" : "strike";
    if (result === "solved")
      mod.solved = true;
  } else if (mod.type === "relogio" && act.kind === "adjustClock") {
    if (act.field === "hour") {
      mod.hour = ((mod.hour - 1 + act.delta) % 12 + 12) % 12 + 1;
    } else {
      mod.minute = ((mod.minute + act.delta) % 60 + 60) % 60;
    }
    result = "progress";
  } else if (mod.type === "relogio" && act.kind === "confirmClock") {
    result = mod.hour === mod.targetHour && mod.minute === mod.targetMinute ? "solved" : "strike";
    if (result === "solved")
      mod.solved = true;
  } else if (mod.type === "interruptores" && act.kind === "flipSwitch") {
    if (act.index >= 0 && act.index < mod.states.length) {
      mod.states[act.index] = !mod.states[act.index];
      result = "progress";
    }
  } else if (mod.type === "interruptores" && act.kind === "confirmSwitches") {
    result = mod.states.every((s, i) => s === mod.target[i]) ? "solved" : "strike";
    if (result === "solved")
      mod.solved = true;
  } else if (mod.type === "luzes" && act.kind === "pressPad") {
    const map = serialTemVogal(match.serial) ? mod.maps.vogal : mod.maps.semVogal;
    const expected = map[mod.sequence[mod.progress]];
    if (act.color === expected) {
      mod.progress += 1;
      if (mod.progress >= LUZ_STAGE_LEN[mod.stage]) {
        if (mod.stage === 2) {
          mod.solved = true;
          result = "solved";
        } else {
          mod.stage += 1;
          mod.progress = 0;
          result = "progress";
        }
      } else {
        result = "progress";
      }
    } else {
      mod.progress = 0;
      result = "strike";
    }
  }
  if (result === "strike") {
    match.strikes += 1;
    if (match.strikes >= 3) {
      match.status = "lost";
      match.loseReason = "erros";
      match.finishedRemainingMs = Math.max(0, remainingMs);
    }
  }
  if (result === "solved" && match.modules.every((m) => m.solved)) {
    match.status = "won";
    match.finishedRemainingMs = Math.max(0, remainingMs);
  }
  return result;
}
function publicModule(mod) {
  switch (mod.type) {
    case "fios":
      return { type: "fios", solved: mod.solved, wires: mod.wires, cutIndex: mod.cutIndex };
    case "botao":
      return { type: "botao", solved: mod.solved, color: mod.color, word: mod.word, stripColor: mod.stripColor };
    case "simbolos":
      return { type: "simbolos", solved: mod.solved, shown: mod.shown, pressed: mod.pressed };
    case "morse":
      return { type: "morse", solved: mod.solved, pattern: mod.pattern };
    case "labirinto":
      return { type: "labirinto", solved: mod.solved, size: mod.size, pos: mod.pos, goal: mod.goal };
    case "memoria":
      return { type: "memoria", solved: mod.solved, stage: mod.stage, display: mod.display, labels: mod.labels };
    case "senha":
      return { type: "senha", solved: mod.solved, options: mod.options, indices: mod.indices };
    case "palavras":
      return { type: "palavras", solved: mod.solved, stage: mod.stage, display: mod.display, buttons: mod.buttons };
    case "teclado":
      return { type: "teclado", solved: mod.solved, display: mod.display };
    case "relogio":
      return { type: "relogio", solved: mod.solved, hour: mod.hour, minute: mod.minute };
    case "interruptores":
      return { type: "interruptores", solved: mod.solved, states: mod.states };
    case "luzes":
      return { type: "luzes", solved: mod.solved, sequence: mod.sequence, stage: mod.stage, progress: mod.progress };
  }
}
function publicNeedy(n) {
  const base = { state: n.state, nextAt: n.nextAt, deadlineAt: n.deadlineAt, windowMs: n.windowMs };
  switch (n.type) {
    case "valvula":
      return { type: "valvula", ...base, question: n.question };
    case "ventilacao":
      return { type: "ventilacao", ...base, light: n.light, taps: n.taps };
    case "disco":
      return { type: "disco", ...base, lights: n.lights, position: n.position };
  }
}
function manualSection(mod) {
  switch (mod.type) {
    case "fios":
      return { type: "fios", protocol: mod.protocol };
    case "botao":
      return { type: "botao", protocol: mod.protocol, stripDigits: mod.stripDigits };
    case "simbolos":
      return { type: "simbolos", columns: mod.columns };
    case "morse":
      return { type: "morse", table: mod.table };
    case "labirinto":
      return { type: "labirinto", size: mod.size, vWalls: mod.vWalls, hWalls: mod.hWalls };
    case "memoria":
      return { type: "memoria", rules: mod.rules };
    case "senha":
      return { type: "senha", words: mod.words };
    case "palavras":
      return { type: "palavras", displayMap: mod.displayMap, lists: mod.lists };
    case "teclado":
      return { type: "teclado", rules: mod.rules };
    case "relogio":
      return { type: "relogio", rules: mod.rules };
    case "interruptores":
      return { type: "interruptores", table: mod.table };
    case "luzes":
      return { type: "luzes", maps: mod.maps };
  }
}
function manualNeedy(n) {
  switch (n.type) {
    case "valvula":
      return { type: "valvula", answers: n.answers };
    case "ventilacao":
      return { type: "ventilacao", modeByLight: n.modeByLight };
    case "disco":
      return { type: "disco", table: n.table };
  }
}
function megaView(match) {
  return {
    serial: match.serial,
    strikes: match.strikes,
    status: match.status,
    loseReason: match.loseReason,
    finishedRemainingMs: match.finishedRemainingMs,
    modules: match.modules.map(publicModule),
    needies: (match.needies ?? []).map(publicNeedy)
  };
}
function legacyRng(seedText) {
  let h = 2166136261;
  for (const ch of seedText) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h = Math.imul(h ^ h >>> 15, 2246822519);
    h = Math.imul(h ^ h >>> 13, 3266489917);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}
function samusView(match) {
  const sections = ALL_MODULES.map((type) => {
    const real = match.modules.find((m) => m.type === type);
    if (real)
      return manualSection(real);
    const decoy = (match.manualModules ?? []).find((m) => m.type === type) ?? CREATORS[type](legacyRng(`${match.serial}:${type}`), match.serial);
    return manualSection(decoy);
  });
  const needySections = ALL_NEEDY.map((type, i) => {
    const real = (match.needies ?? []).find((n) => n.type === type);
    if (real)
      return manualNeedy(real);
    const decoy = (match.manualNeedies ?? []).find((n) => n.type === type) ?? NEEDY_CREATORS[type](legacyRng(`${match.serial}:${type}`), match.difficulty, 0, i);
    return manualNeedy(decoy);
  });
  return {
    strikes: match.strikes,
    status: match.status,
    loseReason: match.loseReason,
    finishedRemainingMs: match.finishedRemainingMs,
    solvedCount: match.modules.filter((m) => m.solved).length,
    totalModules: match.modules.length,
    sections,
    needySections
  };
}
function memoryRuleText(rule) {
  switch (rule.kind) {
    case "position":
      return `Posição ${rule.value}`;
    case "label":
      return `Número ${rule.value}`;
    case "samePosition":
      return `Mesma posição da etapa ${rule.stage + 1}`;
    case "sameLabel":
      return `Mesmo número da etapa ${rule.stage + 1}`;
  }
}
  return module.exports;
})();
// ===== FIM: LÓGICA DO JOGO =====
const { createMatch, applyAct, megaView, samusView, settleNeedy } = game;

// ---------- salas (estado autoritativo, em memória) ----------
// sala = { code, difficulty, status, hostRole, megaName, megaToken,
//          samusName, samusToken, match, endsAt, signals, lastSeenAt }
const salas = new Map();
let proximoSinalId = 1;

const DIFICULDADES = ['facil', 'normal', 'dificil'];
const PAPEIS = ['mega', 'samus'];
const MODULOS = [
  'fios', 'botao', 'simbolos', 'morse', 'labirinto', 'memoria',
  'senha', 'palavras', 'teclado', 'relogio', 'interruptores', 'luzes',
  'valvula', 'ventilacao', 'disco',
];

function novoCodigo() {
  const letras = 'ABCDEFGHJKMNPQRSTUVWXYZ';
  let code;
  do {
    code = [...crypto.randomBytes(5)].map((b) => letras[b % letras.length]).join('');
  } while (salas.has(code));
  return code;
}
function papelDe(sala, token) {
  if (sala.megaToken && sala.megaToken === token) return 'mega';
  if (sala.samusToken && sala.samusToken === token) return 'samus';
  return null;
}
function limparExpiradas() {
  const agora = Date.now();
  for (const [code, sala] of salas) {
    if (agora - sala.lastSeenAt > TEMPO_GUARDAR) salas.delete(code);
  }
}
// se o tempo acabou, explode; carente que zerou a contagem conta erro
function settleTimeout(sala) {
  const match = sala.match;
  if (sala.status === 'playing' && match && match.status === 'playing') {
    if (sala.endsAt && Date.now() > sala.endsAt) {
      match.status = 'lost';
      match.loseReason = 'tempo';
      match.finishedRemainingMs = 0;
      sala.status = 'finished';
    } else if (
      settleNeedy(match, Date.now(), Math.random, sala.endsAt ? Math.max(0, sala.endsAt - Date.now()) : null)
    ) {
      if (match.status !== 'playing') sala.status = 'finished';
    }
  }
  return match;
}
function viewFor(sala, role, match, result) {
  return {
    ok: true,
    error: null,
    code: sala.code,
    role,
    isHost: sala.hostRole === role,
    difficulty: sala.difficulty,
    status: sala.status,
    megaName: sala.megaName,
    samusName: sala.samusName,
    serverNow: Date.now(),
    endsAt: sala.endsAt,
    // visão filtrada pelo papel: robô azul recebe a bomba, caçadora o manual
    match: match ? (role === 'mega' ? megaView(match) : samusView(match)) : null,
    result: result == null ? null : result,
  };
}
function emptyView(error) {
  return {
    ok: false, error, code: null, role: null, isHost: false, difficulty: null,
    status: null, megaName: null, samusName: null, serverNow: Date.now(),
    endsAt: null, match: null, result: null,
  };
}
function startMatch(sala, difficulty) {
  const now = Date.now();
  sala.difficulty = difficulty;
  sala.match = createMatch(difficulty, Math.random, now);
  sala.endsAt = now + sala.match.durationMs;
  sala.status = 'playing';
  return sala.match;
}

// ---------- validação (mesmos limites das actions do Muse) ----------
const nomeValido = (v) => typeof v === 'string' && v.trim().length >= 1 && v.trim().length <= 20;
const codigoValido = (v) => typeof v === 'string' && v.trim().toUpperCase().length === 5;
const tokenValido = (v) => typeof v === 'string' && v.length >= 8 && v.length <= 80;
const dificuldadeValida = (v) => DIFICULDADES.includes(v);

// cada ação devolve o mesmo formato da action correspondente do Muse
const ACOES = {
  createRoom(args) {
    if (!nomeValido(args.name)) return { ok: false, error: 'Escreve seu nome', code: null, token: null, role: null };
    if (!PAPEIS.includes(args.role) || !dificuldadeValida(args.difficulty)) {
      return { ok: false, error: 'Não consegui criar a sala. Tenta de novo.', code: null, token: null, role: null };
    }
    limparExpiradas();
    const code = novoCodigo();
    const token = crypto.randomUUID();
    salas.set(code, {
      code,
      difficulty: args.difficulty,
      status: 'lobby',
      hostRole: args.role,
      megaName: args.role === 'mega' ? args.name.trim() : null,
      megaToken: args.role === 'mega' ? token : null,
      samusName: args.role === 'samus' ? args.name.trim() : null,
      samusToken: args.role === 'samus' ? token : null,
      match: null,
      endsAt: null,
      signals: [],
      lastSeenAt: Date.now(),
    });
    return { ok: true, error: null, code, token, role: args.role };
  },

  joinRoom(args) {
    const falha = (error) => ({ ok: false, error, code: null, token: null, role: null });
    if (!codigoValido(args.code)) return falha('Sala não encontrada. Confere o código.');
    if (!nomeValido(args.name)) return falha('Escreve seu nome');
    const sala = salas.get(args.code.trim().toUpperCase());
    if (!sala) return falha('Sala não encontrada. Confere o código.');
    // convidado não dobra: token conhecido volta pro mesmo personagem
    if (args.token && tokenValido(args.token)) {
      const role = papelDe(sala, args.token);
      if (role) {
        sala.lastSeenAt = Date.now();
        return { ok: true, error: null, code: sala.code, token: args.token, role };
      }
    }
    const freeRole = !sala.megaToken ? 'mega' : !sala.samusToken ? 'samus' : null;
    if (!freeRole) return falha('Essa sala já tem os dois jogadores.');
    const token = crypto.randomUUID();
    if (freeRole === 'mega') { sala.megaName = args.name.trim(); sala.megaToken = token; }
    else { sala.samusName = args.name.trim(); sala.samusToken = token; }
    sala.lastSeenAt = Date.now();
    return { ok: true, error: null, code: sala.code, token, role: freeRole };
  },

  getRoom(args) {
    const sala = salaDoJogador(args);
    if (!sala) return emptyView(salaErro(args));
    const role = papelDe(sala, args.token);
    return viewFor(sala, role, settleTimeout(sala));
  },

  startGame(args) {
    const sala = salaDoJogador(args);
    if (!sala) return emptyView(salaErro(args));
    const role = papelDe(sala, args.token);
    if (sala.hostRole !== role) return emptyView('Só quem criou a sala começa a partida.');
    if (!sala.megaToken || !sala.samusToken) return emptyView('Falta o outro jogador entrar.');
    if (args.difficulty != null && !dificuldadeValida(args.difficulty)) return emptyView('Dificuldade inválida.');
    return viewFor(sala, role, startMatch(sala, args.difficulty || sala.difficulty));
  },

  act(args) {
    const sala = salaDoJogador(args);
    if (!sala) return emptyView(salaErro(args));
    const role = papelDe(sala, args.token);
    if (role !== 'mega') return emptyView('Só o robô azul mexe nos módulos.');
    const match = settleTimeout(sala);
    if (!match || sala.status !== 'playing' || match.status !== 'playing') {
      return viewFor(sala, role, match, 'ignored');
    }
    if (!MODULOS.includes(args.moduleType) || !args.act || typeof args.act !== 'object') {
      return viewFor(sala, role, match, 'ignored');
    }
    const remainingMs = Math.max(0, (sala.endsAt || Date.now()) - Date.now());
    const result = applyAct(match, args.moduleType, args.act, remainingMs, Math.random, Date.now());
    if (match.status !== 'playing') sala.status = 'finished';
    return viewFor(sala, role, match, result);
  },

  restartGame(args) {
    const sala = salaDoJogador(args);
    if (!sala) return emptyView(salaErro(args));
    const role = papelDe(sala, args.token);
    if (sala.hostRole !== role) return emptyView('Só quem criou a sala reinicia.');
    if (!sala.megaToken || !sala.samusToken) return emptyView('Falta o outro jogador.');
    if (args.difficulty != null && !dificuldadeValida(args.difficulty)) return emptyView('Dificuldade inválida.');
    if (args.swap) {
      sala.hostRole = sala.hostRole === 'mega' ? 'samus' : 'mega';
      [sala.megaName, sala.samusName] = [sala.samusName, sala.megaName];
      [sala.megaToken, sala.samusToken] = [sala.samusToken, sala.megaToken];
    }
    const match = startMatch(sala, args.difficulty || sala.difficulty);
    return viewFor(sala, papelDe(sala, args.token) || role, match);
  },

  setDifficulty(args) {
    const sala = salaDoJogador(args);
    if (!sala) return emptyView(salaErro(args));
    const role = papelDe(sala, args.token);
    if (sala.hostRole === role && sala.status === 'lobby' && dificuldadeValida(args.difficulty)) {
      sala.difficulty = args.difficulty;
    }
    return viewFor(sala, role, settleTimeout(sala));
  },

  sendSignal(args) {
    const sala = salaDoJogador(args);
    if (!sala) return { ok: false };
    if (!['offer', 'answer', 'ice', 'bye'].includes(args.kind)) return { ok: false };
    if (typeof args.payload !== 'string' || args.payload.length > 24000) return { ok: false };
    const role = papelDe(sala, args.token);
    // sinal velho não serve pra chamada nova
    sala.signals = sala.signals.filter((s) => s.createdAt > Date.now() - 2 * 60 * 1000);
    sala.signals.push({
      id: proximoSinalId++,
      fromRole: role,
      toRole: role === 'mega' ? 'samus' : 'mega',
      kind: args.kind,
      payload: args.payload,
      createdAt: Date.now(),
    });
    if (sala.signals.length > 200) sala.signals = sala.signals.slice(-200);
    return { ok: true };
  },

  pollSignals(args) {
    const sala = salaDoJogador(args);
    if (!sala || !Number.isInteger(args.afterId) || args.afterId < 0) {
      return { ok: false, serverNow: Date.now(), signals: [] };
    }
    const role = papelDe(sala, args.token);
    const signals = sala.signals
      .filter((s) => s.toRole === role && s.id > args.afterId)
      .slice(0, 60)
      .map((s) => ({ id: s.id, kind: s.kind, payload: s.payload, createdAt: s.createdAt }));
    return { ok: true, serverNow: Date.now(), signals };
  },

  leaveRoom(args) {
    if (!codigoValido(args.code) || !tokenValido(args.token)) return { ok: false };
    const sala = salas.get(args.code.trim().toUpperCase());
    if (!sala) return { ok: true };
    const role = papelDe(sala, args.token);
    if (!role) return { ok: true };
    const otherToken = role === 'mega' ? sala.samusToken : sala.megaToken;
    if (!otherToken) {
      salas.delete(sala.code);
    } else {
      if (role === 'mega') { sala.megaName = null; sala.megaToken = null; }
      else { sala.samusName = null; sala.samusToken = null; }
      sala.status = 'lobby';
      sala.match = null;
      sala.endsAt = null;
      sala.hostRole = role === 'mega' ? 'samus' : 'mega'; // quem ficou vira anfitrião
      sala.lastSeenAt = Date.now();
    }
    return { ok: true };
  },
};

function salaDoJogador(args) {
  if (!codigoValido(args.code) || !tokenValido(args.token)) return null;
  const sala = salas.get(args.code.trim().toUpperCase());
  if (!sala || !papelDe(sala, args.token)) return null;
  sala.lastSeenAt = Date.now();
  return sala;
}
function salaErro(args) {
  if (codigoValido(args.code) && !salas.has(args.code.trim().toUpperCase())) {
    return 'Sala não encontrada.';
  }
  return 'Você não está nessa sala.';
}

// ---------- HTTP (jogo + ações + saúde) ----------
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg',
};
const cacheB64 = new Map();
const cacheGzip = new Map();
function temJogo() {
  try { return fs.existsSync(path.join(GAME_DIR, 'index.html')); } catch (e) { return false; }
}
function servirArquivo(req, res, relativo, cache) {
  const alvo = path.normalize(path.join(GAME_DIR, relativo));
  if (!alvo.startsWith(path.normalize(GAME_DIR) + path.sep)) return false;
  let dados;
  try { dados = fs.readFileSync(alvo); } catch (e) {
    // No GitHub as imagens vão em base64 (<arquivo>.b64, texto), porque
    // o push pelo conector só aceita UTF-8; aqui decodifica e cacheia.
    if (cacheB64.has(alvo)) dados = cacheB64.get(alvo);
    else {
      try {
        dados = Buffer.from(fs.readFileSync(alvo + '.b64', 'utf8').replace(/\s/g, ''), 'base64');
        cacheB64.set(alvo, dados);
      } catch (e2) { return false; }
    }
  }
  const tipo = MIME[path.extname(alvo).toLowerCase()] || 'application/octet-stream';
  const cabecalhos = { 'Content-Type': tipo, 'Cache-Control': cache };
  // texto (jogo, css) vai comprimido pro celular baixar rápido
  if (/^(text\/|application\/json)/.test(tipo) && /\bgzip\b/.test(req.headers['accept-encoding'] || '')) {
    if (!cacheGzip.has(alvo)) cacheGzip.set(alvo, zlib.gzipSync(dados));
    dados = cacheGzip.get(alvo);
    cabecalhos['Content-Encoding'] = 'gzip';
    cabecalhos.Vary = 'Accept-Encoding';
  }
  cabecalhos['Content-Length'] = dados.length;
  res.writeHead(200, cabecalhos);
  if (req.method !== 'HEAD') res.end(dados); else res.end();
  return true;
}
function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
// reserva se public/ não foi junto no deploy: convite com o código
function paginaConvite(codigoBruto) {
  const codigo = String(codigoBruto || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 5);
  return '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>Núcleo em Fusão: Robô Azul × Caçadora</title></head>' +
    '<body style="font-family:sans-serif;background:#070b1e;color:#e8f2ff;' +
    'display:grid;place-items:center;min-height:100vh;margin:0;text-align:center;padding:20px;box-sizing:border-box">' +
    '<div style="max-width:420px;width:100%">' +
    '<h1 style="margin:0 0 6px">NÚCLEO EM FUSÃO</h1>' +
    '<p>Você foi convidado pra uma sala!</p>' +
    (codigo
      ? '<div style="font-size:52px;font-weight:900;letter-spacing:12px;background:#fff;color:#070b1e;' +
        'border-radius:16px;padding:14px 6px 14px 18px;margin:14px 0">' + esc(codigo) + '</div>'
      : '<p>Peça o código da sala pra quem criou.</p>') +
    '<p>um jogo de @icarolex</p></div></body></html>';
}
function responderJson(res, status, obj) {
  const dados = Buffer.from(JSON.stringify(obj));
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': dados.length,
    'Cache-Control': 'no-store',
    // o build do itch.io roda em outro domínio e fala com este servidor
    'Access-Control-Allow-Origin': '*',
  });
  res.end(dados);
}

const servidor = http.createServer((req, res) => {
  let rota = (req.url || '/').split('?')[0];
  try { rota = decodeURIComponent(rota); } catch (e) {}

  if (rota === '/saude') {
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'no-store',
    });
    return res.end(JSON.stringify({ ok: true, salas: salas.size, jogo: temJogo() }));
  }

  if (rota.startsWith('/api/')) {
    // preflight do build do itch.io (outro domínio, POST com JSON)
    if (req.method === 'OPTIONS') {
      res.writeHead(204, {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Max-Age': '86400',
        'Content-Length': 0,
      });
      return res.end();
    }
    if (req.method !== 'POST') return responderJson(res, 405, { ok: false, error: 'Método não permitido.' });
    const acao = ACOES[rota.slice('/api/'.length)];
    if (!acao) return responderJson(res, 404, { ok: false, error: 'Ação não encontrada.' });
    const pedacos = [];
    let total = 0;
    req.on('data', (d) => {
      total += d.length;
      if (total > MAX_BODY) { req.destroy(); return; }
      pedacos.push(d);
    });
    req.on('end', () => {
      let args;
      try { args = JSON.parse(Buffer.concat(pedacos).toString('utf8') || '{}'); }
      catch (e) { return responderJson(res, 400, { ok: false, error: 'Pedido inválido.' }); }
      if (!args || typeof args !== 'object' || Array.isArray(args)) args = {};
      try { responderJson(res, 200, acao(args)); }
      catch (e) {
        console.error('erro na ação', rota, e);
        responderJson(res, 500, { ok: false, error: 'Algo deu errado. Tenta de novo.' });
      }
    });
    return;
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('metodo nao permitido');
  }
  // o jogo: / e /entrar?codigo=XXXXX (link direto/QR) servem o mesmo
  // index, sempre fresco (no-store) pro celular pegar a versão nova;
  // os arquivos de assets têm hash no nome e podem cachear pra sempre
  if (rota === '/entrar' || rota === '/jogar' || rota === '/' || rota === '/index.html') {
    if (servirArquivo(req, res, 'index.html', 'no-store')) return;
    if (rota === '/entrar') {
      const params = new URLSearchParams((req.url || '').split('?')[1] || '');
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
      return res.end(paginaConvite(params.get('codigo') || params.get('sala')));
    }
  }
  if ((rota.startsWith('/assets/') && !rota.endsWith('.b64')) || rota === '/icon.webp') {
    const comHash = /-[a-z0-9]{8}\.[a-z0-9]+$/i.test(rota);
    const cache = comHash ? 'public, max-age=31536000, immutable' : 'public, max-age=3600';
    if (servirArquivo(req, res, rota.slice(1), cache)) return;
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('nao encontrado');
  }
  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('nao encontrado');
});

setInterval(limparExpiradas, 60 * 1000);

servidor.listen(PORT, () =>
  console.log(`Núcleo em Fusão (standalone) rodando na porta ${PORT}`));
