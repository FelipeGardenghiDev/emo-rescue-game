// ============================================================================
// CARTINHA DE NATAL (PERSONALIZE AQUI COMO QUISER)
// ============================================================================
const CHRISTMAS_LETTER = {
  tag: "FELIZ NATAL • 2026",
  title: "Para Duda",
  paragraphs: [
    "Como sempre, meu amô fez o possível e o impossível pra me salvar. Você sempre me dá muita força, um apoio descomunal e faz dos meus dias os melhores que alguém poderia viver.",
    "Já não enxergo mais minha vida sem você, e sou muito muito muito muito feliz por termos cruzado nossos caminhos nessa vida.",
    "Esse joguinho nasceu como um presente especial pra você faz um tempinho, e como eu tô pobrinho xoxo capenga, eu quis atualizar ele com uma fasezinha bônus de Natal pra te lembrar o quanto eu amo ter você ao meu lado, em cada fase da minha vida.",
    "Obrigado por ser minha melhor companhia, meu abrigo e o meu melhor presente. Feliz 3º Natal que passamos juntos!!!! (EBA!!!)",
    "Te amo muito, minha gatinha! ❤️",
  ],
  signature: "Com todo amor, Felipe",
};

// ============================================================================
// DOM & CONSTANTES
// ============================================================================
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const stageRoot = document.getElementById("game-stage");
const mainMenuOverlay = document.getElementById("kh-main-menu");
const commandList = document.getElementById("kh-command-list");
const stagePanel = document.getElementById("kh-stage-panel");
const controlsPanel = document.getElementById("kh-controls-panel");
const stageGrid = document.getElementById("kh-stage-grid");
const menuSelectedStageTag = document.getElementById("menu-selected-stage-tag");
const menuFsTag = document.getElementById("menu-fs-tag");
const menuAudioTag = document.getElementById("menu-audio-tag");

const stageTopbar = document.getElementById("stage-topbar");
const topMenuBtn = document.getElementById("top-menu-btn");
const topRestartBtn = document.getElementById("top-restart-btn");
const topPauseBtn = document.getElementById("top-pause-btn");
const topMuteBtn = document.getElementById("top-mute-btn");
const topFsBtn = document.getElementById("top-fs-btn");
const mobileFsBtn = document.getElementById("mobile-fs-btn");

const iconPause = document.getElementById("icon-pause");
const iconPlay = document.getElementById("icon-play");
const iconVolOn = document.getElementById("icon-vol-on");
const iconVolOff = document.getElementById("icon-vol-off");
const iconFsEnter = document.getElementById("icon-fs-enter");
const iconFsExit = document.getElementById("icon-fs-exit");

const pauseOverlay = document.getElementById("kh-pause-menu");
const pauseStageInfo = document.getElementById("pause-stage-info");
const pauseResumeBtn = document.getElementById("pause-resume-btn");
const pauseRestartBtn = document.getElementById("pause-restart-btn");
const pauseFsBtn = document.getElementById("pause-fs-btn");
const pauseMainMenuBtn = document.getElementById("pause-mainmenu-btn");

const victoryActions = document.getElementById("kh-victory-actions");
const canvasLetterCta = document.getElementById("canvas-letter-cta");
const victoryMenuBtn = document.getElementById("victory-menu-btn");

const letterModal = document.getElementById("letter-modal");
const letterTagEl = document.getElementById("letter-tag");
const letterTitleEl = document.getElementById("letter-title");
const letterBodyEl = document.getElementById("letter-body");
const letterStatsEl = document.getElementById("letter-stats");
const letterSignatureEl = document.getElementById("letter-signature");
const letterCloseX = document.getElementById("letter-close");
const letterCloseBtn = document.getElementById("letter-close-btn");
const letterReplayBtn = document.getElementById("letter-replay");

const WIDTH = canvas.width;
const HEIGHT = canvas.height;
const FONT = "Montserrat, -apple-system, BlinkMacSystemFont, sans-serif";

const GRAVITY = 0.48;
const MOVE_SPEED = 4.65;
const JUMP_SPEED = -11.4;
const DOUBLE_JUMP_SPEED = -10.5;
const VARIABLE_JUMP_CUT = 0.56;
const TURN_BOOST = 1.12;
const GROUND_STOP_FRICTION = 0.56;
const AIR_STOP_FRICTION = 0.8;
const COYOTE_FRAMES = 8;
const JUMP_BUFFER_FRAMES = 8;
const RESPAWN_LOCK_FRAMES = 18;
const RESPAWN_DROP_HEIGHT = 18;
const FALLING_SHAKE_FRAMES = 32;
const FALLING_RESPAWN_FRAMES = 150;
const CRYSTAL_RESPAWN_FRAMES = 135;
const MUSIC_STEP_DURATION = 0.36;
const FRAME_UNIT = 1000 / 60;
const MAX_FRAME_MS = 1000 / 24;
const MAX_UPDATE_STEPS = 3;
const TRANSITION_HALF_DURATION = 22;
const CUTSCENE_DURATION = 210;
const AudioContextClass = window.AudioContext || window["webkitAudioContext"];

let audioContext = null;
let audioMasterGain = null;
let audioSfxGain = null;
let audioMusicGain = null;
let musicLoopStarted = false;
let musicLoopTimer = null;
let musicStepIndex = 0;
let lastFrameTime = null;
let frameAccumulator = 0;

const keys = {
  left: false,
  right: false,
  jump: false,
  jumpHeld: false,
  jumpJustPressed: false,
};

// ============================================================================
// BIOMAS & 10 FASES ARTESANAIS
// ============================================================================
const BIOMES = {
  village: {
    label: "Vila de Inverno",
    accent: "#60a5fa",
    skyTop: "#08122b",
    skyMid: "#13224a",
    skyBot: "#091024",
    glow: "#93c5fd",
    mountain: "#101c3d",
    villageFar: "#121f42",
    villageNear: "#192a54",
    roof: "#253b70",
    brick: "#1e2948",
    brickLight: "#2e3f6e",
    brickLine: "#0f172a",
  },
  aurora: {
    label: "Aurora Estrelada",
    accent: "#34d399",
    skyTop: "#051428",
    skyMid: "#0e2948",
    skyBot: "#09162e",
    glow: "#6ee7b7",
    mountain: "#0d223b",
    villageFar: "#102842",
    villageNear: "#153352",
    roof: "#1f4970",
    brick: "#1b314a",
    brickLight: "#28486b",
    brickLine: "#0d1b2a",
  },
  cathedral: {
    label: "Catedral Congelada",
    accent: "#a78bfa",
    skyTop: "#0b0d29",
    skyMid: "#1b1d4a",
    skyBot: "#0e1029",
    glow: "#c4b5fd",
    mountain: "#15173d",
    villageFar: "#1a1c47",
    villageNear: "#23255c",
    roof: "#31337a",
    brick: "#232247",
    brickLight: "#343269",
    brickLine: "#121129",
  },
  christmas: {
    label: "Noite de Natal",
    accent: "#f5d076",
    skyTop: "#071129",
    skyMid: "#14244d",
    skyBot: "#0b132b",
    glow: "#f5d076",
    mountain: "#101e40",
    villageFar: "#14254d",
    villageNear: "#1b3263",
    roof: "#284685",
    brick: "#212b4d",
    brickLight: "#314073",
    brickLine: "#0f162b",
  },
};

const levels = [
  // FASE 01 — Introdução suave
  {
    name: "Telhados da Noite",
    biome: "village",
    hint: "Atravesse os telhados nevados, colete os corações e pegue a chave.",
    start: { x: 56, y: 386 },
    checkpoint: { x: 498, y: 206, width: 24, height: 54, spawn: { x: 526, y: 206 }, label: "Checkpoint no telhado alto" },
    key: { x: 750, y: 162, color: "#f5d076" },
    goal: { x: 874, y: 318, width: 46, height: 62, type: "portal" },
    hearts: [
      { id: "l1-h1", x: 180, y: 312 },
      { id: "l1-h2", x: 364, y: 266 },
      { id: "l1-h3", x: 702, y: 172 },
    ],
    trampolines: [],
    platforms: [
      { x: 0, y: 440, width: 236, height: 100 },
      { x: 120, y: 352, width: 132, height: 18 },
      { x: 300, y: 306, width: 136, height: 18 },
      { x: 490, y: 260, width: 128, height: 18 },
      { x: 672, y: 214, width: 140, height: 18 },
      { x: 830, y: 380, width: 130, height: 160 },
    ],
    hazards: [],
  },

  // FASE 02 — Primeiros cristais de espinho
  {
    name: "Beco dos Espinhos",
    biome: "village",
    hint: "Desvie dos cristais no chão e alcance a chave no alto do beco.",
    start: { x: 52, y: 376 },
    checkpoint: { x: 516, y: 238, width: 24, height: 54, spawn: { x: 514, y: 238 }, label: "Checkpoint no beco alto" },
    key: { x: 706, y: 194, color: "#93c5fd" },
    goal: { x: 874, y: 224, width: 46, height: 62, type: "portal" },
    hearts: [
      { id: "l2-h1", x: 220, y: 336 },
      { id: "l2-h2", x: 376, y: 294 },
      { id: "l2-h3", x: 766, y: 310 },
    ],
    trampolines: [],
    platforms: [
      { x: 0, y: 430, width: 170, height: 110 },
      { x: 160, y: 378, width: 132, height: 18 },
      { x: 322, y: 336, width: 120, height: 18 },
      { x: 474, y: 292, width: 122, height: 18 },
      { x: 640, y: 246, width: 118, height: 18 },
      { x: 740, y: 352, width: 72, height: 18 },
      { x: 804, y: 286, width: 156, height: 254 },
    ],
    hazards: [
      { x: 188, y: 430, width: 110, height: 18 },
      { x: 332, y: 430, width: 108, height: 18 },
      { x: 476, y: 430, width: 110, height: 18 },
      { x: 622, y: 430, width: 122, height: 18 },
    ],
  },

  // FASE 03 — Introdução às plataformas móveis de gelo
  {
    name: "Ponte de Gelo",
    biome: "village",
    hint: "Use as plataformas móveis de cristal para cruzar o vale congelado.",
    start: { x: 44, y: 356 },
    checkpoint: { x: 454, y: 256, width: 24, height: 54, spawn: { x: 456, y: 256 }, label: "Checkpoint da ilha central" },
    key: { x: 650, y: 158, color: "#f5d076" },
    goal: { x: 874, y: 258, width: 46, height: 62, type: "portal" },
    hearts: [
      { id: "l3-h1", x: 286, y: 312 },
      { id: "l3-h2", x: 468, y: 204 },
      { id: "l3-h3", x: 710, y: 256 },
    ],
    trampolines: [],
    platforms: [
      { x: 0, y: 410, width: 162, height: 130 },
      { x: 246, baseX: 246, y: 364, baseY: 364, width: 104, height: 18, moving: { axis: "x", range: 52, speed: 0.025, phase: 0 } },
      { x: 416, y: 310, width: 118, height: 18 },
      { x: 616, baseX: 616, y: 298, baseY: 298, width: 104, height: 18, moving: { axis: "x", range: 56, speed: 0.026, phase: 1.8 } },
      { x: 604, y: 208, width: 110, height: 18 },
      { x: 822, y: 320, width: 138, height: 220 },
    ],
    hazards: [
      { x: 188, y: 442, width: 144, height: 18 },
      { x: 374, y: 442, width: 162, height: 18 },
      { x: 580, y: 442, width: 180, height: 18 },
    ],
  },

  // FASE 04 — Desbloqueio do Pulo Duplo!
  {
    name: "Torre dos Sinos",
    biome: "aurora",
    hint: "Pegue as Asas de Pulo Duplo no centro para vencer o grande salto até a chave!",
    start: { x: 46, y: 386 },
    checkpoint: { x: 320, y: 266, width: 24, height: 54, spawn: { x: 344, y: 266 }, label: "Checkpoint do altar" },
    powerUp: { type: "double-jump", x: 392, y: 274, collected: false },
    key: { x: 146, y: 102, color: "#6ee7b7" },
    goal: { x: 874, y: 198, width: 46, height: 62, type: "portal" },
    hearts: [
      { id: "l4-h1", x: 222, y: 326 },
      { id: "l4-h2", x: 256, y: 162 },
      { id: "l4-h3", x: 656, y: 156 },
    ],
    trampolines: [],
    refreshCrystals: [],
    platforms: [
      { x: 0, y: 440, width: 170, height: 100 },
      { x: 186, y: 376, width: 102, height: 18 },
      // Altar central do Pulo Duplo
      { x: 306, y: 320, width: 132, height: 18 },
      // Degrau alto (164px acima do altar — EXIGE Pulo Duplo!)
      { x: 108, y: 156, width: 120, height: 18 },
      // Plataforma intermediária alta (abismo de 230px — EXIGE Pulo Duplo!)
      { x: 458, y: 198, width: 112, height: 18 },
      // Grande salto final de 246px com Pulo Duplo até o portal
      { x: 816, y: 260, width: 144, height: 280 },
    ],
    hazards: [
      { x: 188, y: 442, width: 180, height: 18 },
      { x: 400, y: 442, width: 180, height: 18 },
      { x: 616, y: 442, width: 180, height: 18 },
    ],
  },

  // FASE 05 — Pulo Duplo + Presentes Trampolim (grandes altitudes e vãos!)
  {
    name: "Jardim dos Presentes",
    biome: "aurora",
    hint: "Combine o impulso dos presentes com o Pulo Duplo no ar para alcançar os terraços!",
    start: { x: 42, y: 386 },
    checkpoint: { x: 386, y: 164, width: 24, height: 54, spawn: { x: 410, y: 164 }, label: "Checkpoint no jardim suspenso" },
    key: { x: 676, y: 84, color: "#f5d076" },
    goal: { x: 874, y: 238, width: 46, height: 62, type: "portal" },
    hearts: [
      { id: "l5-h1", x: 242, y: 244 },
      { id: "l5-h2", x: 548, y: 150 },
      { id: "l5-h3", x: 766, y: 168 },
    ],
    trampolines: [
      { x: 214, y: 392, width: 36, height: 26, bounce: -15.3, squish: 0, box: "#e11d48", ribbon: "#f5d076" },
      { x: 526, y: 348, width: 36, height: 26, bounce: -15.4, squish: 0, box: "#0284c7", ribbon: "#e0f2fe" },
    ],
    refreshCrystals: [],
    platforms: [
      { x: 0, y: 440, width: 148, height: 100 },
      { x: 182, y: 418, width: 102, height: 18 },
      { x: 340, y: 218, width: 136, height: 18 },
      { x: 492, y: 374, width: 104, height: 18 },
      // Terraço altíssimo (240px acima do 2º trampolim — exige Trampolim + Pulo Duplo!)
      { x: 634, y: 134, width: 112, height: 18 },
      { x: 822, y: 300, width: 138, height: 240 },
    ],
    hazards: [
      { x: 306, y: 442, width: 162, height: 18 },
      { x: 622, y: 442, width: 180, height: 18 },
    ],
  },

  // FASE 06 — Elevadores Esmagadores (Crushers!) + Pulo Duplo
  {
    name: "Galeria das Estrelas",
    biome: "aurora",
    hint: "Cuidado com os tetos de pedra sobre os elevadores — pule antes de ser esmagada!",
    start: { x: 44, y: 382 },
    checkpoint: { x: 416, y: 274, width: 24, height: 54, spawn: { x: 440, y: 274 }, label: "Checkpoint da galeria central" },
    key: { x: 716, y: 112, color: "#93c5fd" },
    goal: { x: 874, y: 226, width: 46, height: 62, type: "portal" },
    hearts: [
      { id: "l6-h1", x: 264, y: 222 },
      { id: "l6-h2", x: 586, y: 196 },
      { id: "l6-h3", x: 750, y: 268 },
    ],
    trampolines: [],
    refreshCrystals: [],
    platforms: [
      { x: 0, y: 436, width: 146, height: 104 },
      // Elevador 1 + Teto esmagador logo acima (vão mínimo = 40px < 52px!)
      { x: 214, baseX: 214, y: 318, baseY: 318, width: 100, height: 18, moving: { axis: "y", range: 82, speed: 0.026, phase: 0 } },
      { x: 204, y: 158, width: 120, height: 38 },
      // Ilha segura do checkpoint
      { x: 392, y: 328, width: 118, height: 18 },
      // Elevador 2 + Teto esmagador logo acima (vão mínimo = 38px < 52px!)
      { x: 548, baseX: 548, y: 286, baseY: 286, width: 96, height: 18, moving: { axis: "y", range: 82, speed: 0.028, phase: 2.1 } },
      { x: 538, y: 132, width: 116, height: 34 },
      // Galeria da chave (alcançável com Pulo Duplo saindo do elevador 2!)
      { x: 682, y: 162, width: 94, height: 18 },
      { x: 822, y: 288, width: 138, height: 252 },
    ],
    hazards: [
      { x: 168, y: 442, width: 198, height: 18 },
      { x: 398, y: 442, width: 198, height: 18 },
      { x: 622, y: 442, width: 180, height: 18 },
    ],
  },

  // FASE 07 — Caminho do Vento (Pontes de neve frágeis + grandes vãos de Pulo Duplo!)
  {
    name: "Caminho do Vento",
    biome: "cathedral",
    hint: "As pontes claras cedem ao pisar! Encadeie o Pulo Duplo para cruzar o abismo.",
    start: { x: 42, y: 366 },
    checkpoint: { x: 438, y: 248, width: 24, height: 54, spawn: { x: 454, y: 248 }, label: "Checkpoint da pedra firme" },
    key: { x: 696, y: 118, color: "#c4b5fd" },
    goal: { x: 874, y: 238, width: 46, height: 62, type: "portal" },
    hearts: [
      { id: "l7-h1", x: 256, y: 300 },
      { id: "l7-h2", x: 570, y: 186 },
      { id: "l7-h3", x: 774, y: 196 },
    ],
    trampolines: [],
    refreshCrystals: [],
    platforms: [
      { x: 0, y: 420, width: 132, height: 120 },
      { x: 220, y: 356, width: 84, height: 18, falling: true },
      { x: 416, y: 302, width: 108, height: 18 },
      { x: 540, y: 244, width: 80, height: 18, falling: true },
      // Chave bem alta acima da ponte frágil (exige Pulo Duplo)
      { x: 658, y: 168, width: 102, height: 18 },
      { x: 820, y: 300, width: 140, height: 240 },
    ],
    hazards: [
      { x: 152, y: 442, width: 216, height: 18 },
      { x: 396, y: 442, width: 198, height: 18 },
      { x: 616, y: 442, width: 180, height: 18 },
    ],
  },

  // FASE 08 — Cela das Estrelas (NOVO: Cristais de Recarga no Ar estilo Celeste!)
  {
    name: "Cela das Estrelas",
    biome: "cathedral",
    hint: "Toque os Cristais Azuis no ar para recarregar seu Pulo Duplo sobre os abismos!",
    start: { x: 46, y: 384 },
    checkpoint: { x: 396, y: 178, width: 24, height: 54, spawn: { x: 404, y: 178 }, label: "Checkpoint no alto da cela" },
    key: { x: 462, y: 180, color: "#fb7185" },
    goal: { x: 868, y: 198, width: 46, height: 62, type: "portal" },
    hearts: [
      { id: "l8-h1", x: 244, y: 238 },
      { id: "l8-h2", x: 610, y: 156 },
      { id: "l8-h3", x: 742, y: 212 },
    ],
    trampolines: [],
    refreshCrystals: [
      { x: 256, y: 294, cooldown: 0 },
      { x: 628, y: 224, cooldown: 0 },
      { x: 740, y: 176, cooldown: 0 },
    ],
    platforms: [
      { x: 0, y: 438, width: 140, height: 102 },
      // Grande subida usando Cristal 1 + Pulo Duplo!
      { x: 378, y: 232, width: 126, height: 18 },
      // Ilha pequena com espinho no meio
      { x: 544, y: 304, width: 92, height: 18 },
      // Abismo de 280px vencido com Cristais 2 e 3 no ar!
      { x: 816, y: 260, width: 144, height: 280 },
    ],
    hazards: [
      { x: 162, y: 440, width: 198, height: 18 },
      { x: 390, y: 440, width: 198, height: 18 },
      { x: 616, y: 440, width: 180, height: 18 },
      { x: 572, y: 286, width: 36, height: 18 },
    ],
  },

  // FASE 09 — Catedral de Inverno (Desafio Completo: Trampolim + Esmagador + Ponte Frágil + Cristal!)
  {
    name: "Catedral de Inverno",
    biome: "cathedral",
    hint: "Desafio completo: trampolim, elevador esmagador, ponte frágil e cristal aéreo!",
    start: { x: 40, y: 386 },
    checkpoint: { x: 374, y: 182, width: 24, height: 54, spawn: { x: 396, y: 182 }, label: "Checkpoint da nave central" },
    key: { x: 676, y: 86, color: "#f5d076" },
    goal: { x: 874, y: 198, width: 46, height: 62, type: "portal" },
    hearts: [
      { id: "l9-h1", x: 204, y: 254 },
      { id: "l9-h2", x: 534, y: 190 },
      { id: "l9-h3", x: 756, y: 162 },
    ],
    trampolines: [
      { x: 184, y: 390, width: 36, height: 26, bounce: -15.3, squish: 0, box: "#7c3aed", ribbon: "#f5d076" },
    ],
    refreshCrystals: [
      { x: 642, y: 176, cooldown: 0 },
      { x: 760, y: 210, cooldown: 0 },
    ],
    platforms: [
      { x: 0, y: 440, width: 128, height: 100 },
      { x: 154, y: 416, width: 96, height: 18 },
      // Nave central segura (checkpoint)
      { x: 280, y: 236, width: 168, height: 18 },
      // Ponte frágil após o checkpoint
      { x: 492, y: 266, width: 82, height: 18, falling: true },
      // Elevador com teto esmagador no meio da catedral
      { x: 598, baseX: 598, y: 298, baseY: 298, width: 88, height: 18, moving: { axis: "y", range: 64, speed: 0.028, phase: 0 } },
      // Teto esmagador + plataforma da chave no topo! (vão no topo do elevador = 234 - 186 = 48px < 52px!)
      { x: 648, y: 136, width: 94, height: 50 },
      { x: 816, y: 260, width: 144, height: 280 },
    ],
    hazards: [
      { x: 274, y: 442, width: 216, height: 18 },
      { x: 514, y: 442, width: 270, height: 18 },
      { x: 312, y: 218, width: 36, height: 18 },
    ],
  },

  // FASE 10 — Gran Finale: Noite de Natal!
  {
    name: "Noite de Natal",
    biome: "christmas",
    hint: "Use tudo que aprendeu para alcançar a Estrela de Natal no topo e salvar o garoto!",
    isBonusChristmas: true,
    start: { x: 40, y: 386 },
    checkpoint: { x: 298, y: 176, width: 24, height: 54, spawn: { x: 326, y: 176 }, label: "Checkpoint das Luzes de Natal" },
    key: { x: 564, y: 66, color: "#f5d076", isStar: true },
    goal: { x: 794, y: 118, width: 84, height: 142, type: "rescue" },
    treePos: { x: 896, y: 260 },
    hearts: [
      { id: "l10-h1", x: 246, y: 272 },
      { id: "l10-h2", x: 472, y: 158 },
      { id: "l10-h3", x: 690, y: 222 },
    ],
    trampolines: [
      { x: 230, y: 384, width: 36, height: 26, bounce: -15.2, squish: 0, ribbon: "#f5d076", box: "#e11d48" },
      { x: 670, y: 336, width: 36, height: 26, bounce: -15.4, squish: 0, ribbon: "#fb7185", box: "#16a34a" },
    ],
    refreshCrystals: [
      { x: 468, y: 214, cooldown: 0 },
      { x: 626, y: 174, cooldown: 0 },
    ],
    platforms: [
      { x: 0, y: 440, width: 154, height: 100 },
      { x: 188, y: 410, width: 116, height: 18 },
      { x: 288, y: 230, width: 132, height: 18 },
      // Ponte de neve móvel sob o céu da Estrela
      { x: 512, baseX: 512, y: 258, baseY: 258, width: 104, height: 18, moving: { axis: "x", range: 52, speed: 0.025, phase: 0 } },
      // Ilha altíssima da Estrela de Natal (alcançável com Cristal + Pulo Duplo!)
      { x: 520, y: 118, width: 112, height: 18 },
      // Plataforma do 2º presente trampolim
      { x: 640, y: 362, width: 96, height: 18 },
      { x: 742, y: 260, width: 218, height: 280 },
    ],
    hazards: [
      { x: 332, y: 440, width: 144, height: 18 },
      { x: 498, y: 440, width: 126, height: 18 },
    ],
  },
];

const TOTAL_HEARTS = levels.reduce((sum, lvl) => sum + lvl.hearts.length, 0);

const game = {
  state: "menu",
  levelIndex: 0,
  deaths: 0,
  collectedHearts: new Set(),
  floatingTexts: [],
  flashes: [],
  particles: [],
  snowflakes: [],
  skyLanterns: [],
  messageTimer: 0,
  message: "",
  player: createPlayer(getSpawnPoint(levels[0].start)),
  doubleJumpUnlocked: false,
  collectedKey: false,
  respawnTimer: 0,
  endingUnlocked: false,
  cageOpenProgress: 0,
  muted: false,
  tick: 0,
  runStartTime: 0,
  runElapsedSec: 0,
  activeCheckpoint: null,
  screenShake: 0,
  selectedMenuLevel: 0,
  menuCursorIndex: 0,
  activeSubpanel: null,
  pseudoFullscreen: false,
  frameDelta: 1,
  transitionTimer: 0,
  transitionTargetLevel: 0,
  transitionText: "",
  transitionBiome: "",
  cutsceneTimer: 0,
  cutsceneStage: 0,
  cutsceneTargetX: 0,
  letterOpen: false,
  letterUnlocked: false,
};

function getSpawnPoint(start) {
  return { x: start.x, y: start.y - RESPAWN_DROP_HEIGHT };
}

function createPlayer(start) {
  const hairNodes = Array.from({ length: 4 }, () => ({ x: start.x + 10, y: start.y + 18 }));
  return {
    x: start.x,
    y: start.y,
    prevX: start.x,
    prevY: start.y,
    width: 28,
    height: 52,
    vx: 0,
    vy: 0,
    grounded: false,
    wasGrounded: false,
    coyoteTimer: 0,
    jumpBufferTimer: 0,
    airJumpsLeft: 0,
    squashTimer: 0,
    boostTrailTimer: 0,
    facing: 1,
    standingPlatform: null,
    hairNodes,
  };
}

function getRenderLevelIndex() {
  if (game.state === "menu") {
    return game.selectedMenuLevel;
  }
  return Math.min(game.levelIndex, levels.length - 1);
}

function getLevel() {
  return levels[getRenderLevelIndex()];
}

function getBiome(level = getLevel()) {
  return BIOMES[level.biome] || BIOMES.village;
}

function resetDynamicPlatforms(level) {
  for (const p of level.platforms) {
    if (p.moving) {
      p.x = p.baseX;
      p.y = p.baseY;
      p.dx = 0;
      p.dy = 0;
    }
    if (p.falling) {
      p.fallState = "solid";
      p.fallTimer = 0;
      p.fallOffset = 0;
    }
  }
  if (level.refreshCrystals) {
    for (const c of level.refreshCrystals) {
      c.cooldown = 0;
    }
  }
}

function clearLevelProgress() {
  game.collectedKey = false;
  game.endingUnlocked = false;
  game.cageOpenProgress = 0;
  game.activeCheckpoint = null;
}

function spawnPlayer() {
  const level = getLevel();
  resetDynamicPlatforms(level);
  const spawnBase = game.activeCheckpoint ? game.activeCheckpoint.spawn : level.start;
  const spawn = getSpawnPoint(spawnBase);
  game.player = createPlayer(spawn);
  game.player.airJumpsLeft = game.doubleJumpUnlocked ? 1 : 0;
  game.player.vy = 0.8;
  game.respawnTimer = RESPAWN_LOCK_FRAMES;
}

function enterLevel() {
  clearLevelProgress();
  // Fases 05+ já iniciam com Pulo Duplo desbloqueado (mesmo via Seleção de Fases)
  if (game.levelIndex >= 4) {
    game.doubleJumpUnlocked = true;
  } else if (game.levelIndex < 3) {
    game.doubleJumpUnlocked = false;
  } else if (levels[3].powerUp) {
    // Na Fase 04, o altar fica disponível se ainda não tiver desbloqueado
    levels[3].powerUp.collected = game.doubleJumpUnlocked;
  }
  spawnPlayer();
  const lvl = getLevel();
  game.message = `Fase ${String(game.levelIndex + 1).padStart(2, "0")}: ${lvl.hint}`;
  game.messageTimer = 220;
}

function startGame(stageIndex = game.selectedMenuLevel) {
  ensureAudioReady();
  closeChristmasLetter();
  closeSubpanels();
  game.selectedMenuLevel = stageIndex;
  game.state = "playing";
  game.levelIndex = stageIndex;
  game.deaths = 0;
  game.floatingTexts = [];
  game.flashes = [];
  game.particles = [];
  game.screenShake = 0;
  game.runStartTime = performance.now();
  game.runElapsedSec = 0;
  game.letterUnlocked = false;
  game.doubleJumpUnlocked = stageIndex >= 4;
  if (levels[3].powerUp) {
    levels[3].powerUp.collected = game.doubleJumpUnlocked;
  }
  enterLevel();
  playSound("start");
  updateUiState();
}

function returnToMainMenu() {
  closeChristmasLetter();
  closeSubpanels();
  game.state = "menu";
  game.screenShake = 0;
  keys.left = false;
  keys.right = false;
  keys.jump = false;
  keys.jumpHeld = false;
  playSound("menu-cancel");
  updateUiState();
}

function restartLevel() {
  if (game.state === "menu") {
    startGame(game.selectedMenuLevel);
    return;
  }
  closeChristmasLetter();
  game.state = "playing";
  game.flashes = [];
  game.particles = [];
  game.screenShake = 0;
  enterLevel();
  playSound("portal");
  updateUiState();
}

function togglePause() {
  if (game.letterOpen) {
    closeChristmasLetter();
    return;
  }
  if (game.state === "playing") {
    game.state = "paused";
    playSound("menu-move");
    updateUiState();
    return;
  }
  if (game.state === "paused") {
    game.state = "playing";
    playSound("menu-confirm");
    updateUiState();
  }
}

function startLevelTransition(nextLevelIndex) {
  game.state = "transition";
  game.transitionTimer = 0;
  game.transitionTargetLevel = nextLevelIndex;
  const target = levels[nextLevelIndex];
  game.transitionText = `FASE ${String(nextLevelIndex + 1).padStart(2, "0")} — ${target.name.toUpperCase()}`;
  game.transitionBiome = (BIOMES[target.biome] || BIOMES.village).label.toUpperCase();
  updateUiState();
}

function startEndingCutscene() {
  const level = getLevel();
  game.state = "cutscene";
  game.cutsceneTimer = 0;
  game.cutsceneStage = 0;
  game.cutsceneTargetX = level.goal.x + 12;
  game.message = "";
  game.messageTimer = 0;
  game.player.vx = 0;
  game.player.vy = 0;
  game.player.y = 260 - game.player.height;
  game.runElapsedSec = Math.max(1, Math.round((performance.now() - game.runStartTime) / 1000));
  updateUiState();
}

function addFlash(x, y, color, radius = 12, life = 24) {
  game.flashes.push({ x, y, color, radius, life, maxLife: life });
}

function addFloatingText(x, y, text, color = "#fb7185") {
  game.floatingTexts.push({ x, y, text, color, life: 46, maxLife: 46 });
}

function addParticles(x, y, color, amount, power, shape = "circle") {
  for (let index = 0; index < amount; index += 1) {
    const angle = (Math.PI * 2 * index) / amount + Math.random() * 0.45;
    const speed = power * (0.45 + Math.random() * 0.78);
    game.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - Math.random() * 0.9,
      radius: shape === "heart" ? 4.2 + Math.random() * 2.2 : 2 + Math.random() * 2.8,
      life: 28 + Math.floor(Math.random() * 18),
      color,
      shape,
    });
  }
}

// ============================================================================
// CARTINHA DE NATAL INTERATIVA
// ============================================================================
function getRunTitle() {
  const hearts = game.collectedHearts.size;
  if (hearts >= TOTAL_HEARTS && game.deaths === 0) {
    return "Resgate Perfeito de Natal";
  }
  if (hearts >= TOTAL_HEARTS) {
    return "Coração Completo do Natal";
  }
  if (hearts >= Math.ceil(TOTAL_HEARTS / 2)) {
    return "Heroína da Noite de Natal";
  }
  return "Salvadora da Noite de Inverno";
}

function formatDuration(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  if (mins === 0) {
    return `${secs}s`;
  }
  return `${mins}m ${String(secs).padStart(2, "0")}s`;
}

function populateChristmasLetter() {
  if (!letterModal) return;
  letterTagEl.textContent = CHRISTMAS_LETTER.tag;
  letterTitleEl.textContent = CHRISTMAS_LETTER.title;
  letterBodyEl.innerHTML = "";
  for (const paragraph of CHRISTMAS_LETTER.paragraphs) {
    const p = document.createElement("p");
    p.textContent = paragraph;
    letterBodyEl.appendChild(p);
  }
  letterSignatureEl.textContent = CHRISTMAS_LETTER.signature;

  letterStatsEl.innerHTML = "";
  const pills = [
    { text: `Corações: ${game.collectedHearts.size} / ${TOTAL_HEARTS}`, gold: true },
    { text: `Tempo: ${formatDuration(game.runElapsedSec)}`, gold: false },
    { text: getRunTitle(), gold: true },
  ];
  for (const pill of pills) {
    const span = document.createElement("span");
    span.className = pill.gold ? "letter-stat-pill gold" : "letter-stat-pill";
    span.textContent = pill.text;
    letterStatsEl.appendChild(span);
  }
}

function openChristmasLetter() {
  if (!letterModal) return;
  ensureAudioReady();
  populateChristmasLetter();
  letterModal.hidden = false;
  game.letterOpen = true;
  playSound("letter");
  updateUiState();
}

function closeChristmasLetter() {
  if (!letterModal) return;
  letterModal.hidden = true;
  game.letterOpen = false;
  updateUiState();
}

// ============================================================================
// MENU KINGDOM HEARTS — SUBPAINÉIS, GRID DAS 10 FASES & FULLSCREEN
// ============================================================================
function renderStageGrid() {
  if (!stageGrid) return;
  stageGrid.innerHTML = "";

  levels.forEach((lvl, idx) => {
    const biome = BIOMES[lvl.biome] || BIOMES.village;
    const found = lvl.hearts.filter((h) => game.collectedHearts.has(h.id)).length;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `kh-stage-card${idx === game.selectedMenuLevel ? " is-current" : ""}`;
    btn.style.setProperty("--stage-accent", biome.accent);
    btn.innerHTML = `
      <div>
        <div class="kh-stage-num">FASE ${String(idx + 1).padStart(2, "0")}</div>
        <div class="kh-stage-name">${lvl.name}</div>
        <div class="kh-stage-biome">${biome.label}</div>
      </div>
      <div class="kh-stage-hearts">${found}/${lvl.hearts.length} ♥</div>
    `;
    btn.addEventListener("mouseenter", () => {
      game.selectedMenuLevel = idx;
      playSound("menu-move");
      updateUiState();
    });
    btn.addEventListener("click", () => {
      playSound("menu-confirm");
      startGame(idx);
    });
    stageGrid.appendChild(btn);
  });
}

function openSubpanel(panelName) {
  game.activeSubpanel = panelName;
  if (stagePanel) stagePanel.hidden = panelName !== "stages";
  if (controlsPanel) controlsPanel.hidden = panelName !== "controls";
  if (panelName === "stages") {
    renderStageGrid();
  }
  playSound("menu-confirm");
}

function closeSubpanels() {
  game.activeSubpanel = null;
  if (stagePanel) stagePanel.hidden = true;
  if (controlsPanel) controlsPanel.hidden = true;
}

function isFullscreenActive() {
  return Boolean(document.fullscreenElement) || game.pseudoFullscreen;
}

async function toggleFullscreen() {
  ensureAudioReady();
  const target = stageRoot || document.documentElement;

  if (document.fullscreenElement) {
    try {
      await document.exitFullscreen();
    } catch {
      // ignore
    }
    game.pseudoFullscreen = false;
    stageRoot?.classList.remove("is-pseudo-fullscreen");
    updateUiState();
    return;
  }

  if (game.pseudoFullscreen) {
    game.pseudoFullscreen = false;
    stageRoot?.classList.remove("is-pseudo-fullscreen");
    updateUiState();
    return;
  }

  if (target && target.requestFullscreen && document.fullscreenEnabled) {
    try {
      await target.requestFullscreen();
      if (screen.orientation && screen.orientation.lock) {
        screen.orientation.lock("landscape").catch(() => {});
      }
      updateUiState();
      return;
    } catch {
      // fallback abaixo
    }
  }

  // Fallback elegante para iOS Safari e webviews
  game.pseudoFullscreen = true;
  stageRoot?.classList.add("is-pseudo-fullscreen");
  updateUiState();
}

function getMenuItems() {
  return Array.from(commandList ? commandList.querySelectorAll(".kh-cmd-item") : []);
}

function setMenuCursor(index) {
  const items = getMenuItems();
  if (!items.length) return;
  game.menuCursorIndex = ((index % items.length) + items.length) % items.length;
  items.forEach((el, idx) => el.classList.toggle("is-selected", idx === game.menuCursorIndex));
}

function executeMenuAction(action) {
  if (action === "new-game") {
    playSound("menu-confirm");
    startGame(0);
  } else if (action === "select-stage") {
    openSubpanel("stages");
  } else if (action === "fullscreen") {
    playSound("menu-confirm");
    toggleFullscreen();
  } else if (action === "mute") {
    game.muted = !game.muted;
    applyMuteState();
    playSound("menu-move");
  } else if (action === "controls") {
    openSubpanel("controls");
  }
}

// ============================================================================
// ÁUDIO PROCEDURAL (CAIXINHA DE MÚSICA NATALINA + SONS CLÁSSICOS DE MENU)
// ============================================================================
function ensureAudioReady() {
  if (!AudioContextClass) return;

  if (!audioContext) {
    audioContext = new AudioContextClass();
    audioMasterGain = audioContext.createGain();
    audioSfxGain = audioContext.createGain();
    audioMusicGain = audioContext.createGain();

    audioMasterGain.gain.value = 1.05;
    audioSfxGain.gain.value = 1.05;
    audioMusicGain.gain.value = 0.34;

    audioSfxGain.connect(audioMasterGain);
    audioMusicGain.connect(audioMasterGain);
    audioMasterGain.connect(audioContext.destination);
  }

  if (audioContext.state !== "running") {
    audioContext.resume().then(() => {
      applyMuteState();
      if (musicLoopStarted && !musicLoopTimer) {
        scheduleMusicStep();
      }
    }).catch(() => {});
  }

  if (!musicLoopStarted) {
    startMusicLoop();
  }

  applyMuteState();
}

function createNoiseBuffer() {
  if (!audioContext) return null;
  const length = Math.max(1, Math.floor(audioContext.sampleRate * 0.16));
  const buffer = audioContext.createBuffer(1, length, audioContext.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) {
    data[i] = (Math.random() * 2 - 1) * 0.3;
  }
  return buffer;
}

function playTone({ type = "sine", frequency = 440, frequencyEnd = frequency, duration = 0.18, gain = 0.06, delay = 0, bus = "sfx" }) {
  if (!audioContext) return;
  const now = audioContext.currentTime + delay;
  const osc = audioContext.createOscillator();
  const gainNode = audioContext.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(frequency, now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(1, frequencyEnd), now + duration);

  gainNode.gain.setValueAtTime(0.0001, now);
  gainNode.gain.exponentialRampToValueAtTime(gain, now + 0.016);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gainNode);
  gainNode.connect(bus === "music" ? audioMusicGain : audioSfxGain);
  osc.start(now);
  osc.stop(now + duration + 0.03);
}

function playNoise({ duration = 0.1, gain = 0.03, delay = 0, bus = "sfx" }) {
  if (!audioContext) return;
  const buffer = createNoiseBuffer();
  if (!buffer) return;
  const now = audioContext.currentTime + delay;
  const source = audioContext.createBufferSource();
  const filter = audioContext.createBiquadFilter();
  const gainNode = audioContext.createGain();

  source.buffer = buffer;
  filter.type = "highpass";
  filter.frequency.setValueAtTime(520, now);

  gainNode.gain.setValueAtTime(0.0001, now);
  gainNode.gain.exponentialRampToValueAtTime(gain, now + 0.01);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  source.connect(filter);
  filter.connect(gainNode);
  gainNode.connect(bus === "music" ? audioMusicGain : audioSfxGain);
  source.start(now);
  source.stop(now + duration + 0.02);
}

const N = {
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0,
  C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.0, A3: 220.0,
};

const CHRISTMAS_MELODY = [
  { bell: N.E5, bass: N.C3 }, { bell: N.E5, bass: null }, { bell: N.E5, bass: N.G3 }, { bell: null, bass: null },
  { bell: N.E5, bass: N.C3 }, { bell: N.E5, bass: null }, { bell: N.E5, bass: N.G3 }, { bell: null, bass: null },
  { bell: N.E5, bass: N.C3 }, { bell: N.G5, bass: null }, { bell: N.C5, bass: N.E3 }, { bell: N.D5, bass: null },
  { bell: N.E5, bass: N.C3 }, { bell: null, bass: N.G3 }, { bell: null, bass: null }, { bell: null, bass: null },
  { bell: N.F5, bass: N.F3 }, { bell: N.F5, bass: null }, { bell: N.F5, bass: N.C3 }, { bell: N.F5, bass: null },
  { bell: N.F5, bass: N.C3 }, { bell: N.E5, bass: null }, { bell: N.E5, bass: N.G3 }, { bell: N.E5, bass: null },
  { bell: N.E5, bass: N.G3 }, { bell: N.D5, bass: null }, { bell: N.D5, bass: N.D3 }, { bell: N.E5, bass: null },
  { bell: N.D5, bass: N.G3 }, { bell: null, bass: null }, { bell: N.G5, bass: N.G3 }, { bell: null, bass: null },
];

const BIOME_THEMES = {
  village: [
    { bell: N.C5, bass: N.C3 }, { bell: N.G4, bass: null }, { bell: N.E5, bass: null }, { bell: N.G4, bass: null },
    { bell: N.D5, bass: N.A3 }, { bell: N.A4, bass: null }, { bell: N.E5, bass: null }, { bell: N.C5, bass: null },
    { bell: N.C5, bass: N.F3 }, { bell: N.A4, bass: null }, { bell: N.F5, bass: null }, { bell: N.C5, bass: null },
    { bell: N.B4, bass: N.G3 }, { bell: N.G4, bass: null }, { bell: N.D5, bass: null }, { bell: N.B4, bass: null },
  ],
  aurora: [
    { bell: N.E5, bass: N.E3 }, { bell: N.B4, bass: null }, { bell: N.G5, bass: null }, { bell: N.E5, bass: null },
    { bell: N.D5, bass: N.D3 }, { bell: N.A4, bass: null }, { bell: N.F5, bass: null }, { bell: N.D5, bass: null },
    { bell: N.C5, bass: N.C3 }, { bell: N.G4, bass: null }, { bell: N.E5, bass: null }, { bell: N.C5, bass: null },
    { bell: N.B4, bass: N.G3 }, { bell: N.D5, bass: null }, { bell: N.G5, bass: null }, { bell: N.D5, bass: null },
  ],
  cathedral: [
    { bell: N.A4, bass: N.A3 }, { bell: N.E5, bass: null }, { bell: N.C5, bass: null }, { bell: N.E5, bass: null },
    { bell: N.F5, bass: N.F3 }, { bell: N.C5, bass: null }, { bell: N.A4, bass: null }, { bell: N.C5, bass: null },
    { bell: N.G5, bass: N.C3 }, { bell: N.E5, bass: null }, { bell: N.C5, bass: null }, { bell: N.E5, bass: null },
    { bell: N.D5, bass: N.G3 }, { bell: N.B4, bass: null }, { bell: N.G4, bass: null }, { bell: N.B4, bass: null },
  ],
  christmas: CHRISTMAS_MELODY,
};

function playMusicLayer(step) {
  if (game.state === "paused" || document.hidden) return;
  const lvl = getLevel();
  const isChristmasTrack =
    lvl.biome === "christmas" || game.state === "victory" || game.state === "cutscene" || game.state === "menu";
  const sequence = isChristmasTrack ? CHRISTMAS_MELODY : BIOME_THEMES[lvl.biome] || BIOME_THEMES.village;
  const note = sequence[step % sequence.length];

  if (note.bass) {
    playTone({ type: "triangle", frequency: note.bass, frequencyEnd: note.bass * 0.995, duration: 0.62, gain: 0.03, bus: "music" });
  }
  if (note.bell) {
    playTone({ type: "sine", frequency: note.bell, duration: 0.4, gain: isChristmasTrack ? 0.026 : 0.022, bus: "music" });
    playTone({ type: "triangle", frequency: note.bell * 2, duration: 0.16, gain: 0.007, delay: 0.01, bus: "music" });
  }
}

function scheduleMusicStep() {
  if (!audioContext || !musicLoopStarted) return;
  musicLoopTimer = null;
  if (audioContext.state !== "running") return;
  playMusicLayer(musicStepIndex);
  musicStepIndex = (musicStepIndex + 1) % 32;
  musicLoopTimer = window.setTimeout(scheduleMusicStep, MUSIC_STEP_DURATION * 1000);
}

function startMusicLoop() {
  if (musicLoopStarted) return;
  musicLoopStarted = true;
  musicStepIndex = 0;
  scheduleMusicStep();
}

function applyMuteState() {
  if (!audioMasterGain) {
    updateUiState();
    return;
  }
  audioMasterGain.gain.setValueAtTime(game.muted ? 0.0001 : 1.05, audioContext.currentTime);
  updateUiState();
}

function playSoundNow(name) {
  if (!audioContext) return;

  if (name === "menu-move") {
    playTone({ type: "sine", frequency: 740, frequencyEnd: 880, duration: 0.06, gain: 0.03 });
    return;
  }
  if (name === "menu-confirm") {
    playTone({ type: "sine", frequency: 660, frequencyEnd: 880, duration: 0.09, gain: 0.04 });
    playTone({ type: "triangle", frequency: 1046, duration: 0.14, gain: 0.035, delay: 0.05 });
    return;
  }
  if (name === "menu-cancel") {
    playTone({ type: "triangle", frequency: 440, frequencyEnd: 310, duration: 0.1, gain: 0.035 });
    return;
  }
  if (name === "start") {
    playTone({ type: "triangle", frequency: 392, frequencyEnd: 523, duration: 0.14, gain: 0.05 });
    playTone({ type: "sine", frequency: 659, frequencyEnd: 784, duration: 0.2, gain: 0.045, delay: 0.07 });
    return;
  }
  if (name === "jump") {
    playTone({ type: "triangle", frequency: 290, frequencyEnd: 460, duration: 0.12, gain: 0.04 });
    return;
  }
  if (name === "double-jump") {
    playTone({ type: "sine", frequency: 480, frequencyEnd: 780, duration: 0.14, gain: 0.045 });
    playTone({ type: "triangle", frequency: 720, frequencyEnd: 1080, duration: 0.12, gain: 0.028, delay: 0.03 });
    return;
  }
  if (name === "powerup") {
    [440, 554.37, 659.25, 880, 1108.73].forEach((f, idx) => {
      playTone({ type: "sine", frequency: f, duration: 0.22, gain: 0.048, delay: idx * 0.055 });
    });
    return;
  }
  if (name === "crystal") {
    playTone({ type: "sine", frequency: 740, frequencyEnd: 1175, duration: 0.13, gain: 0.045 });
    playTone({ type: "triangle", frequency: 1480, duration: 0.1, gain: 0.025, delay: 0.03 });
    return;
  }
  if (name === "crush") {
    playTone({ type: "sawtooth", frequency: 165, frequencyEnd: 48, duration: 0.26, gain: 0.065 });
    playNoise({ duration: 0.16, gain: 0.038 });
    return;
  }
  if (name === "bounce") {
    playTone({ type: "sine", frequency: 260, frequencyEnd: 760, duration: 0.22, gain: 0.058 });
    playTone({ type: "triangle", frequency: 520, frequencyEnd: 1020, duration: 0.16, gain: 0.032, delay: 0.04 });
    return;
  }
  if (name === "crumble") {
    playNoise({ duration: 0.11, gain: 0.025 });
    playTone({ type: "triangle", frequency: 190, frequencyEnd: 110, duration: 0.12, gain: 0.03 });
    return;
  }
  if (name === "heart") {
    playTone({ type: "sine", frequency: 659, frequencyEnd: 880, duration: 0.11, gain: 0.048 });
    playTone({ type: "triangle", frequency: 1046, frequencyEnd: 1318, duration: 0.15, gain: 0.034, delay: 0.05 });
    return;
  }
  if (name === "checkpoint") {
    playTone({ type: "triangle", frequency: 523, frequencyEnd: 659, duration: 0.11, gain: 0.04 });
    playTone({ type: "sine", frequency: 784, frequencyEnd: 1046, duration: 0.18, gain: 0.034, delay: 0.06 });
    return;
  }
  if (name === "key") {
    playTone({ type: "sine", frequency: 880, frequencyEnd: 1174, duration: 0.12, gain: 0.05 });
    playTone({ type: "triangle", frequency: 1318, frequencyEnd: 1568, duration: 0.16, gain: 0.038, delay: 0.06 });
    return;
  }
  if (name === "portal") {
    playTone({ type: "sine", frequency: 340, frequencyEnd: 680, duration: 0.22, gain: 0.05 });
    playTone({ type: "triangle", frequency: 220, frequencyEnd: 440, duration: 0.22, gain: 0.032, delay: 0.05 });
    return;
  }
  if (name === "cage-open") {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, idx) => {
      playTone({ type: "sine", frequency: f, duration: 0.22, gain: 0.046, delay: idx * 0.06 });
    });
    return;
  }
  if (name === "death") {
    playTone({ type: "sawtooth", frequency: 260, frequencyEnd: 80, duration: 0.22, gain: 0.042 });
    playNoise({ duration: 0.09, gain: 0.014, delay: 0.01 });
    return;
  }
  if (name === "rescue" || name === "letter") {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      playTone({ type: "sine", frequency: f, duration: 0.26, gain: 0.048, delay: idx * 0.09 });
      playTone({ type: "triangle", frequency: f * 2, duration: 0.14, gain: 0.014, delay: idx * 0.09 + 0.01 });
    });
  }
}

function playSound(name) {
  ensureAudioReady();
  if (!audioContext) return;
  if (audioContext.state !== "running") {
    audioContext.resume().then(() => {
      if (audioContext && audioContext.state === "running") playSoundNow(name);
    }).catch(() => {});
    return;
  }
  playSoundNow(name);
}

// ============================================================================
// SINCRONIZAÇÃO DE UI
// ============================================================================
function updateUiState() {
  const inMenu = game.state === "menu";
  const inPlay = game.state === "playing";
  const inPause = game.state === "paused";
  const inVictory = game.state === "victory";
  const fs = isFullscreenActive();

  document.body.classList.toggle("is-playing", inPlay || game.state === "transition");

  if (mainMenuOverlay) mainMenuOverlay.hidden = !inMenu;
  if (pauseOverlay) pauseOverlay.hidden = !inPause;
  if (stageTopbar) stageTopbar.hidden = inMenu || inVictory;
  if (victoryActions) victoryActions.hidden = !(inVictory && !game.letterOpen);

  if (menuSelectedStageTag) {
    menuSelectedStageTag.textContent = `${String(game.selectedMenuLevel + 1).padStart(2, "0")} / ${levels.length}`;
  }
  if (menuFsTag) menuFsTag.textContent = fs ? "ATIVADA" : "DESATIVADA";
  if (menuAudioTag) menuAudioTag.textContent = game.muted ? "MUDO" : "LIGADO";
  if (mobileFsBtn) mobileFsBtn.textContent = fs ? "Sair Tela Cheia" : "Tela Cheia";

  if (pauseStageInfo) {
    const lvl = getLevel();
    pauseStageInfo.textContent = `Fase ${String(game.levelIndex + 1).padStart(2, "0")} — ${lvl.name}`;
  }

  if (iconPause && iconPlay) {
    iconPause.hidden = inPause;
    iconPlay.hidden = !inPause;
  }
  if (iconVolOn && iconVolOff) {
    iconVolOn.hidden = game.muted;
    iconVolOff.hidden = !game.muted;
  }
  if (topMuteBtn) {
    topMuteBtn.setAttribute("aria-pressed", String(game.muted));
  }
  if (iconFsEnter && iconFsExit) {
    iconFsEnter.hidden = fs;
    iconFsExit.hidden = !fs;
  }
}

// ============================================================================
// AMBIENTE, NEVE, LANTERNAS FLUTUANTES & PLATAFORMAS DINÂMICAS
// ============================================================================
function createSnowflake(x = Math.random() * WIDTH, y = Math.random() * HEIGHT) {
  const depth = Math.random();
  return {
    x,
    y,
    vx: (-0.18 - depth * 0.34),
    vy: 0.38 + depth * 0.95,
    size: 1.2 + depth * 2.4,
    sway: Math.random() * Math.PI * 2,
    swaySpeed: 0.018 + Math.random() * 0.022,
    alpha: 0.25 + depth * 0.6,
    crystal: depth > 0.72,
    color: depth > 0.8 ? "#fff7d6" : "#e0f2fe",
  };
}

function createSkyLantern() {
  return {
    x: Math.random() * WIDTH,
    y: 120 + Math.random() * 300,
    vy: -0.14 - Math.random() * 0.16,
    sway: Math.random() * Math.PI * 2,
    scale: 0.55 + Math.random() * 0.6,
  };
}

function ensureAmbientParticles() {
  if (game.snowflakes.length === 0) {
    game.snowflakes = Array.from({ length: 68 }, () => createSnowflake());
  }
  if (game.skyLanterns.length === 0) {
    game.skyLanterns = Array.from({ length: 9 }, () => createSkyLantern());
  }
}

function rectsOverlap(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

function updateDynamicPlatforms(level) {
  for (const p of level.platforms) {
    if (p.moving) {
      const prevX = p.x;
      const prevY = p.y;
      const wave = Math.sin(game.tick * p.moving.speed + (p.moving.phase || 0));
      if (p.moving.axis === "x") {
        p.x = p.baseX + wave * p.moving.range;
      } else {
        p.y = p.baseY + wave * p.moving.range;
      }
      p.dx = p.x - prevX;
      p.dy = p.y - prevY;
    }

    if (p.falling) {
      if (p.fallState === "shaking") {
        p.fallTimer += game.frameDelta;
        if (Math.floor(p.fallTimer) % 7 === 0) {
          addParticles(p.x + Math.random() * p.width, p.y + p.height, "#e0f2fe", 2, 0.9);
        }
        if (p.fallTimer >= FALLING_SHAKE_FRAMES) {
          p.fallState = "gone";
          p.fallTimer = 0;
          addParticles(p.x + p.width / 2, p.y + 8, "#bae6fd", 10, 2.2);
          playSound("crumble");
        }
      } else if (p.fallState === "gone") {
        p.fallTimer += game.frameDelta;
        if (p.fallTimer >= FALLING_RESPAWN_FRAMES) {
          p.fallState = "solid";
          p.fallTimer = 0;
          addFlash(p.x + p.width / 2, p.y + 9, "#93c5fd", 10, 18);
        }
      }
    }
  }
}

function updatePlayerHair(player) {
  if (!player.hairNodes) return;
  const anchorX = player.x + player.width / 2 - player.facing * 6;
  const anchorY = player.y + 18;
  player.hairNodes[0].x += (anchorX - player.hairNodes[0].x) * 0.55;
  player.hairNodes[0].y += (anchorY - player.hairNodes[0].y) * 0.55;

  for (let i = 1; i < player.hairNodes.length; i += 1) {
    const prev = player.hairNodes[i - 1];
    const curr = player.hairNodes[i];
    const windX = -player.facing * 3.8 + Math.sin(game.tick * 0.15 + i * 0.9) * 1.1;
    const targetX = prev.x + windX;
    const targetY = prev.y + 3.4 - Math.min(2, Math.abs(player.vx) * 0.35);
    curr.x += (targetX - curr.x) * 0.48;
    curr.y += (targetY - curr.y) * 0.48;
  }
}

function updateEffects() {
  ensureAmbientParticles();

  if (game.messageTimer > 0) {
    game.messageTimer = Math.max(0, game.messageTimer - game.frameDelta);
  }

  game.tick += game.frameDelta;
  game.screenShake *= Math.pow(0.84, game.frameDelta);

  const level = getLevel();
  if (level.trampolines) {
    for (const t of level.trampolines) {
      if (t.squish > 0) t.squish = Math.max(0, t.squish - 0.1 * game.frameDelta);
    }
  }

  if (level.refreshCrystals) {
    for (const c of level.refreshCrystals) {
      if (c.cooldown > 0) {
        c.cooldown = Math.max(0, c.cooldown - game.frameDelta);
        if (c.cooldown === 0) {
          addFlash(c.x, c.y, "#38bdf8", 8, 16);
        }
      }
    }
  }

  if (game.endingUnlocked && game.cageOpenProgress < 1) {
    game.cageOpenProgress = Math.min(1, game.cageOpenProgress + 0.06 * game.frameDelta);
  }

  game.flashes = game.flashes.filter((f) => {
    f.radius += 1.5 * game.frameDelta;
    f.life -= game.frameDelta;
    return f.life > 0;
  });

  game.floatingTexts = game.floatingTexts.filter((ft) => {
    ft.y -= 0.72 * game.frameDelta;
    ft.life -= game.frameDelta;
    return ft.life > 0;
  });

  game.particles = game.particles.filter((p) => {
    p.x += p.vx * game.frameDelta;
    p.y += p.vy * game.frameDelta;
    p.vy += (p.shape === "heart" ? -0.024 : 0.08) * game.frameDelta;
    p.vx *= Math.pow(0.985, game.frameDelta);
    p.radius *= Math.pow(0.988, game.frameDelta);
    p.life -= game.frameDelta;
    return p.life > 0 && p.radius > 0.5;
  });

  for (let i = 0; i < game.snowflakes.length; i += 1) {
    const f = game.snowflakes[i];
    f.sway += f.swaySpeed * game.frameDelta;
    f.x += (f.vx + Math.sin(f.sway) * 0.35) * game.frameDelta;
    f.y += f.vy * game.frameDelta;
    if (f.y > HEIGHT + 14 || f.x < -20) {
      game.snowflakes[i] = createSnowflake(Math.random() * (WIDTH + 60), -10 - Math.random() * 20);
    }
  }

  for (const l of game.skyLanterns) {
    l.sway += 0.02 * game.frameDelta;
    l.y += l.vy * game.frameDelta;
    l.x += Math.sin(l.sway) * 0.18 * game.frameDelta;
    if (l.y < -24) {
      l.y = HEIGHT - 60;
      l.x = Math.random() * WIDTH;
    }
  }
}

// ============================================================================
// GAMEPLAY & FÍSICA
// ============================================================================
function isPlayerCrushed(player, platforms) {
  const core = {
    x: player.x + 4,
    y: player.y + 4,
    width: player.width - 8,
    height: player.height - 8,
  };
  for (const p of platforms) {
    if (p.falling && p.fallState === "gone") continue;
    if (rectsOverlap(core, p)) {
      return true;
    }
  }
  return false;
}

function resolveMovingPlatformPush(player, platforms) {
  for (const p of platforms) {
    if (!p.moving) continue;
    if (!rectsOverlap(player, p)) continue;

    // Empurra a personagem na direção do movimento da plataforma móvel
    if (p.dy < 0) {
      player.y = p.y - player.height;
      player.vy = Math.min(player.vy, 0);
      player.grounded = true;
      player.standingPlatform = p;
    } else if (p.dy > 0) {
      player.y = p.y + p.height;
      player.vy = Math.max(player.vy, 0);
    } else if (p.dx > 0) {
      player.x = p.x + p.width;
    } else if (p.dx < 0) {
      player.x = p.x - player.width;
    }
  }
}

function updatePlaying() {
  const player = game.player;
  const level = getLevel();

  updateEffects();
  updateDynamicPlatforms(level);
  storePlayerPreviousPosition();

  if (game.respawnTimer > 0) {
    game.respawnTimer = Math.max(0, game.respawnTimer - game.frameDelta);
    player.vx = 0;
    player.vy += GRAVITY * 0.85 * game.frameDelta;
    player.y += player.vy * game.frameDelta;
    player.grounded = false;
    player.standingPlatform = null;
    resolvePlatformCollisions(player, level.platforms, "y");
    updatePlayerHair(player);
    keys.jumpJustPressed = false;
    return;
  }

  // Carrega a personagem sobre plataformas móveis e verifica esmagamento
  if (player.grounded && player.standingPlatform) {
    if (player.standingPlatform.dx) player.x += player.standingPlatform.dx;
    if (player.standingPlatform.dy) player.y += player.standingPlatform.dy;
    if (player.standingPlatform.falling && player.standingPlatform.fallState === "solid") {
      player.standingPlatform.fallState = "shaking";
      player.standingPlatform.fallTimer = 0;
    }
  }

  resolveMovingPlatformPush(player, level.platforms);
  if (isPlayerCrushed(player, level.platforms)) {
    keys.jumpJustPressed = false;
    failLevel("Esmagada! Pule antes de encostar no teto!", true);
    return;
  }

  if (player.grounded) {
    player.coyoteTimer = COYOTE_FRAMES;
    player.airJumpsLeft = game.doubleJumpUnlocked ? 1 : 0;
  } else {
    player.coyoteTimer = Math.max(0, player.coyoteTimer - game.frameDelta);
  }
  if (player.jumpBufferTimer > 0) player.jumpBufferTimer = Math.max(0, player.jumpBufferTimer - game.frameDelta);
  if (player.squashTimer > 0) player.squashTimer = Math.max(0, player.squashTimer - game.frameDelta);
  if (player.boostTrailTimer > 0) {
    player.boostTrailTimer = Math.max(0, player.boostTrailTimer - game.frameDelta);
    if (Math.floor(game.tick) % 2 === 0) {
      addParticles(player.x + player.width / 2, player.y + player.height - 6, "#f5d076", 2, 0.8);
    }
  }

  const turningLeft = keys.left && player.vx > 0.35;
  const turningRight = keys.right && player.vx < -0.35;

  if (keys.left) {
    player.vx = -MOVE_SPEED * (player.grounded && turningLeft ? TURN_BOOST : 1);
    player.facing = -1;
    if (turningLeft) player.prevX = player.x;
  } else if (keys.right) {
    player.vx = MOVE_SPEED * (player.grounded && turningRight ? TURN_BOOST : 1);
    player.facing = 1;
    if (turningRight) player.prevX = player.x;
  } else {
    const stopFriction = player.grounded ? GROUND_STOP_FRICTION : AIR_STOP_FRICTION;
    player.vx *= Math.pow(stopFriction, game.frameDelta);
    if (Math.abs(player.vx) < 0.15) player.vx = 0;
  }

  // Pulo normal (chão / coyote time) OU Pulo Duplo no ar!
  const wantsJump = player.jumpBufferTimer > 0 || (keys.jump && player.grounded);
  if (wantsJump && player.coyoteTimer > 0) {
    player.vy = JUMP_SPEED;
    player.grounded = false;
    player.standingPlatform = null;
    player.coyoteTimer = 0;
    player.jumpBufferTimer = 0;
    keys.jumpJustPressed = false;
    addParticles(player.x + player.width / 2, player.y + player.height, "#e0f2fe", 5, 1.3);
    playSound("jump");
  } else if (keys.jumpJustPressed && !player.grounded && player.coyoteTimer <= 0 && player.airJumpsLeft > 0) {
    player.vy = DOUBLE_JUMP_SPEED;
    player.airJumpsLeft -= 1;
    player.jumpBufferTimer = 0;
    keys.jumpJustPressed = false;
    addFlash(player.x + player.width / 2, player.y + player.height - 2, "#38bdf8", 9, 18);
    addParticles(player.x + player.width / 2, player.y + player.height, "#38bdf8", 8, 2.0);
    addParticles(player.x + player.width / 2, player.y + player.height, "#f5d076", 4, 1.6);
    playSound("double-jump");
  }

  keys.jumpJustPressed = false;

  if (!keys.jump && player.vy < -4.2) {
    player.vy *= Math.pow(VARIABLE_JUMP_CUT, 0.25 * game.frameDelta);
  }

  player.vy += GRAVITY * game.frameDelta;

  player.x += player.vx * game.frameDelta;
  if (player.x < 0) {
    player.x = 0;
    player.vx = 0;
  } else if (player.x + player.width > WIDTH) {
    player.x = WIDTH - player.width;
    player.vx = 0;
  }
  resolvePlatformCollisions(player, level.platforms, "x");

  player.wasGrounded = player.grounded;
  player.y += player.vy * game.frameDelta;
  player.grounded = false;
  player.standingPlatform = null;
  resolvePlatformCollisions(player, level.platforms, "y");

  // Verificação final de esmagamento após resolução de colisões
  if (isPlayerCrushed(player, level.platforms)) {
    failLevel("Esmagada! Cuidado com as plataformas móveis!", true);
    return;
  }

  if (player.grounded) {
    player.airJumpsLeft = game.doubleJumpUnlocked ? 1 : 0;
    if (!player.wasGrounded) {
      player.squashTimer = 8;
      addParticles(player.x + player.width / 2, player.y + player.height, "#ffffff", 4, 1.1);
    }
  }

  updatePlayerHair(player);

  if (player.y > HEIGHT + 80) {
    failLevel();
    return;
  }

  // Power-up de Pulo Duplo (Fase 04)
  if (level.powerUp && !level.powerUp.collected) {
    const pu = level.powerUp;
    if (rectsOverlap(player, { x: pu.x - 16, y: pu.y - 16, width: 32, height: 32 })) {
      pu.collected = true;
      game.doubleJumpUnlocked = true;
      player.airJumpsLeft = 1;
      game.screenShake = 6;
      game.message = "PULO DUPLO DESBLOQUEADO! Aperte Pular novamente no ar!";
      game.messageTimer = 240;
      addFlash(pu.x, pu.y, "#38bdf8", 22, 32);
      addFlash(pu.x, pu.y, "#f5d076", 14, 24);
      addParticles(pu.x, pu.y, "#38bdf8", 18, 3.2);
      addParticles(pu.x, pu.y, "#f5d076", 12, 2.5);
      addFloatingText(pu.x, pu.y - 14, "PULO DUPLO!", "#f5d076");
      playSound("powerup");
    }
  }

  // Cristais de Recarga Aérea (Fases 08, 09, 10)
  if (level.refreshCrystals) {
    for (const c of level.refreshCrystals) {
      if (c.cooldown > 0) continue;
      if (rectsOverlap(player, { x: c.x - 14, y: c.y - 14, width: 28, height: 28 })) {
        c.cooldown = CRYSTAL_RESPAWN_FRAMES;
        player.airJumpsLeft = 1;
        addFlash(c.x, c.y, "#38bdf8", 12, 20);
        addParticles(c.x, c.y, "#38bdf8", 10, 2.2);
        addFloatingText(c.x, c.y - 12, "+PULO", "#7dd3fc");
        playSound("crystal");
      }
    }
  }

  if (level.trampolines) {
    for (const tramp of level.trampolines) {
      if (rectsOverlap(player, tramp) && player.vy >= -2) {
        player.y = tramp.y - player.height;
        player.vy = tramp.bounce;
        player.grounded = false;
        player.coyoteTimer = 0;
        player.airJumpsLeft = game.doubleJumpUnlocked ? 1 : 0;
        player.boostTrailTimer = 26;
        tramp.squish = 1;
        game.screenShake = 3.5;
        addFlash(tramp.x + tramp.width / 2, tramp.y, "#f5d076", 12, 20);
        addParticles(tramp.x + tramp.width / 2, tramp.y + 4, "#f5d076", 10, 2.8);
        addParticles(tramp.x + tramp.width / 2, tramp.y + 4, "#fb7185", 5, 2.0, "heart");
        playSound("bounce");
      }
    }
  }

  for (const heart of level.hearts) {
    if (game.collectedHearts.has(heart.id)) continue;
    if (rectsOverlap(player, { x: heart.x - 10, y: heart.y - 10, width: 22, height: 22 })) {
      game.collectedHearts.add(heart.id);
      addFlash(heart.x, heart.y, "#fb7185", 10, 20);
      addParticles(heart.x, heart.y, "#fb7185", 8, 2.2, "heart");
      addFloatingText(heart.x, heart.y - 10, "+1 ♥", "#fb7185");
      playSound("heart");
    }
  }

  activateCheckpoint(level, player);

  if (!game.collectedKey && rectsOverlap(player, { x: level.key.x - 4, y: level.key.y - 4, width: 32, height: 32 })) {
    game.collectedKey = true;
    game.messageTimer = 180;
    addFlash(level.key.x + 12, level.key.y + 12, level.key.color, 18, 28);
    addParticles(level.key.x + 12, level.key.y + 12, level.key.color, 16, 3.0);

    if (game.levelIndex === levels.length - 1) {
      game.endingUnlocked = true;
      game.message = "A Estrela de Natal brilhou! O globo de neve se abriu!";
      game.screenShake = 9;
      addFlash(level.goal.x + level.goal.width / 2, level.goal.y + 55, "#f5d076", 32, 36);
      addParticles(level.goal.x + level.goal.width / 2, level.goal.y + 60, "#f5d076", 24, 4.0);
      addParticles(level.goal.x + level.goal.width / 2, level.goal.y + 60, "#fb7185", 16, 2.8, "heart");
      playSound("cage-open");
    } else {
      game.message = "Chave coletada! O portal se abriu.";
      playSound("key");
    }
  }

  for (const hazard of level.hazards) {
    const fairHazard = { x: hazard.x + 3, y: hazard.y + 4, width: Math.max(4, hazard.width - 6), height: hazard.height - 4 };
    if (rectsOverlap(player, fairHazard)) {
      failLevel();
      return;
    }
  }

  if (game.collectedKey && rectsOverlap(player, level.goal)) {
    addFlash(level.goal.x + level.goal.width / 2, level.goal.y + 30, "#ffffff", 18, 26);
    if (game.levelIndex === levels.length - 1) {
      startEndingCutscene();
    } else {
      startLevelTransition(game.levelIndex + 1);
    }
  }
}

function updateTransition() {
  updateEffects();
  game.transitionTimer += game.frameDelta;
  if (game.transitionTimer >= TRANSITION_HALF_DURATION && game.levelIndex !== game.transitionTargetLevel) {
    game.levelIndex = game.transitionTargetLevel;
    enterLevel();
    playSound("portal");
  }
  if (game.transitionTimer >= TRANSITION_HALF_DURATION * 2) {
    game.state = "playing";
    game.transitionTimer = 0;
    game.transitionText = "";
    updateUiState();
  }
}

function updateCutscene() {
  updateEffects();
  storePlayerPreviousPosition();
  game.cutsceneTimer += game.frameDelta;
  game.player.facing = 1;
  game.player.x = Math.min(game.cutsceneTargetX, game.player.x + 1.35 * game.frameDelta);
  game.player.vx = 0;
  game.player.vy = 0;
  game.player.grounded = true;
  updatePlayerHair(game.player);

  if (game.cutsceneTimer > 28 && Math.floor(game.cutsceneTimer) % 12 === 0) {
    const goal = getLevel().goal;
    const sx = goal.x + 28 + Math.random() * 34;
    const sy = goal.y + 20 + Math.random() * 42;
    addParticles(sx, sy, "#fb7185", 4, 1.5, "heart");
    addParticles(sx + 4, sy - 8, "#f5d076", 4, 1.2);
  }

  if (game.cutsceneTimer >= 110 && game.cutsceneStage === 0) {
    game.cutsceneStage = 1;
    game.screenShake = 3;
    const goal = getLevel().goal;
    addFlash(goal.x + 40, goal.y + 42, "#f5d076", 26, 32);
    addParticles(goal.x + 40, goal.y + 42, "#fb7185", 14, 2.3, "heart");
    addParticles(goal.x + 40, goal.y + 42, "#f5d076", 16, 2.5);
    playSound("rescue");
  }

  if (game.cutsceneTimer >= CUTSCENE_DURATION) {
    game.state = "victory";
    game.letterUnlocked = true;
    updateUiState();
  }
}

function activateCheckpoint(level, player) {
  if (!level.checkpoint || game.activeCheckpoint === level.checkpoint) return;
  if (rectsOverlap(player, level.checkpoint)) {
    game.activeCheckpoint = level.checkpoint;
    game.message = level.checkpoint.label;
    game.messageTimer = 130;
    addFlash(level.checkpoint.x + 12, level.checkpoint.y + 26, "#f5d076", 14, 22);
    addParticles(level.checkpoint.x + 12, level.checkpoint.y + 20, "#f5d076", 10, 1.8);
    playSound("checkpoint");
  }
}

function resolvePlatformCollisions(player, platforms, axis) {
  for (const platform of platforms) {
    if (platform.falling && platform.fallState === "gone") continue;
    if (!rectsOverlap(player, platform)) continue;

    if (axis === "x") {
      if (player.vx > 0) player.x = platform.x - player.width;
      else if (player.vx < 0) player.x = platform.x + platform.width;
      player.vx = 0;
    } else if (player.vy > 0) {
      player.y = platform.y - player.height;
      player.vy = 0;
      player.grounded = true;
      player.standingPlatform = platform;
    } else if (player.vy < 0) {
      player.y = platform.y + platform.height;
      player.vy = 0;
    }
  }
}

function failLevel(customMsg = "", isCrush = false) {
  const player = game.player;
  game.deaths += 1;
  addFlash(player.x + player.width / 2, player.y + player.height / 2, "#fb7185", isCrush ? 20 : 14, 24);
  addParticles(player.x + player.width / 2, player.y + player.height / 2, "#fb7185", isCrush ? 18 : 12, isCrush ? 3.2 : 2.2);
  if (isCrush) {
    addParticles(player.x + player.width / 2, player.y + player.height / 2, "#e0f2fe", 10, 2.6);
  }
  game.screenShake = isCrush ? 9 : 5;
  playSound(isCrush ? "crush" : "death");
  spawnPlayer();
  game.message = customMsg || (game.activeCheckpoint ? "De volta ao checkpoint." : getLevel().hint);
  game.messageTimer = isCrush ? 140 : 110;
}

function update() {
  if (game.state === "playing") {
    updatePlaying();
  } else if (game.state === "transition") {
    updateTransition();
  } else if (game.state === "cutscene") {
    updateCutscene();
  } else if (game.state === "menu" || game.state === "victory") {
    updateEffects();
  }
}

// ============================================================================
// RENDERIZAÇÃO HD INDIE PIXEL ART + ESTAÇÃO DO DESPERTAR (ESTILO KH)
// ============================================================================
function hexToRgba(hex, alpha) {
  const normalized = hex.replace("#", "");
  const r = Number.parseInt(normalized.slice(0, 2), 16);
  const g = Number.parseInt(normalized.slice(2, 4), 16);
  const b = Number.parseInt(normalized.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, alpha))})`;
}

function drawPixelGrid(grid, palette, originX, originY, px = 2) {
  for (let row = 0; row < grid.length; row += 1) {
    const line = grid[row];
    for (let col = 0; col < line.length; col += 1) {
      const ch = line[col];
      if (ch === "." || ch === " ") continue;
      const color = palette[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(originX + col * px), Math.round(originY + row * px), Math.ceil(px), Math.ceil(px));
    }
  }
}

const PIXEL_HEART_GRID = [
  "..kk...kk..",
  ".kRRk.kRRk.",
  "kRWPRkRRRRk",
  "kWPRRRRRRDk",
  "kPRRRRRRRDk",
  ".kRRRRRRDk.",
  "..kRRRRDk..",
  "...kRRDk...",
  "....kDk....",
  ".....k.....",
];

const PIXEL_HEART_PALETTE = { k: "#2b0918", R: "#f43f5e", D: "#be123c", P: "#fda4af", W: "#ffffff" };

const PIXEL_STAR_GRID = [
  "......k......",
  ".....kYk.....",
  ".....kWk.....",
  "....kWYYk....",
  ".kkkWYYYYkkk.",
  "kWWYYYYYYYGGk",
  ".kWYYYYYYGGk.",
  "..kYYYYYGGk..",
  "...kYYYYGk...",
  "..kYYYkYYGk..",
  "..kYYk.kGGk..",
  ".kYYk...kGk..",
  ".kkk.....kkk.",
];

const PIXEL_STAR_PALETTE = { k: "#451a03", W: "#fffbeb", Y: "#f5d076", G: "#d97706" };

const PIXEL_KEY_GRID = [
  "..kkkkk...........",
  ".kWYYYYk..........",
  "kWYYkYYGk.........",
  "kYYk.kYYkkkkkkkkk.",
  "kYYk.kYYYYYYYYYYGk",
  "kYYGkYYGkkkkkkkkGk",
  ".kGGGGk......kGkGk",
  "..kkkkk......kGkGk",
  ".............kk.kk",
];

function drawHeartShape(cx, cy, size, color) {
  const px = Math.max(1.2, size / 5.5);
  drawPixelGrid(PIXEL_HEART_GRID, { ...PIXEL_HEART_PALETTE, R: color || "#f43f5e" }, cx - (11 * px) / 2, cy - (10 * px) / 2, px);
}

function drawStarShape(cx, cy, outerR, innerR, color) {
  const px = Math.max(1.2, outerR / 6.5);
  drawPixelGrid(PIXEL_STAR_GRID, { ...PIXEL_STAR_PALETTE, Y: color || "#f5d076" }, cx - (13 * px) / 2, cy - (13 * px) / 2, px);
}

// Vitral circular giratório inspirado na Station of Awakening (Kingdom Hearts)
function drawStainedGlassRosette(cx, cy, radius, alpha = 0.24) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalAlpha = alpha;

  // Halo azul-real por trás do vitral
  const halo = ctx.createRadialGradient(0, 0, radius * 0.2, 0, 0, radius * 1.25);
  halo.addColorStop(0, "rgba(59, 130, 246, 0.55)");
  halo.addColorStop(0.65, "rgba(29, 78, 216, 0.2)");
  halo.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 1.25, 0, Math.PI * 2);
  ctx.fill();

  // Anel externo girando suavemente
  ctx.save();
  ctx.rotate(game.tick * 0.0022);
  ctx.strokeStyle = "#f5d076";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "#93c5fd";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.84, 0, Math.PI * 2);
  ctx.stroke();

  // 12 pétalas geométricas de vitral
  for (let i = 0; i < 12; i += 1) {
    const a = (Math.PI * 2 * i) / 12;
    ctx.save();
    ctx.rotate(a);
    ctx.strokeStyle = i % 2 === 0 ? "#f5d076" : "#93c5fd";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(0, -radius * 0.34);
    ctx.lineTo(radius * 0.14, -radius * 0.62);
    ctx.lineTo(0, -radius * 0.84);
    ctx.lineTo(-radius * 0.14, -radius * 0.62);
    ctx.closePath();
    ctx.fillStyle = i % 2 === 0 ? "rgba(37, 99, 235, 0.32)" : "rgba(245, 208, 118, 0.2)";
    ctx.fill();
    ctx.stroke();

    // Losango no anel exterior
    ctx.fillStyle = "#f5d076";
    ctx.beginPath();
    ctx.arc(0, -radius * 0.92, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // Anel interior girando em sentido oposto
  ctx.save();
  ctx.rotate(-game.tick * 0.003);
  ctx.strokeStyle = "#e0f2fe";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.44, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 8; i += 1) {
    const a = (Math.PI * 2 * i) / 8;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * radius * 0.18, Math.sin(a) * radius * 0.18);
    ctx.lineTo(Math.cos(a) * radius * 0.44, Math.sin(a) * radius * 0.44);
    ctx.stroke();
  }
  ctx.restore();

  ctx.restore();
}

function drawChristmasTree(baseX, baseY, scale = 1, starLit = true) {
  ctx.save();
  ctx.translate(Math.round(baseX), Math.round(baseY));
  ctx.scale(scale, scale);

  ctx.fillStyle = "rgba(4, 8, 22, 0.48)";
  ctx.fillRect(-52, -4, 104, 8);

  // Tronco detalhado
  ctx.fillStyle = "#1c0f0a";
  ctx.fillRect(-14, -26, 28, 26);
  ctx.fillStyle = "#6b3e26";
  ctx.fillRect(-10, -24, 20, 24);
  ctx.fillStyle = "#8c5434";
  ctx.fillRect(-8, -24, 6, 22);
  ctx.fillStyle = "#4a2818";
  ctx.fillRect(4, -24, 6, 24);

  const tiers = [
    { bottomY: -20, rows: 11, maxHalf: 62 },
    { bottomY: -54, rows: 10, maxHalf: 50 },
    { bottomY: -86, rows: 9, maxHalf: 38 },
    { bottomY: -114, rows: 8, maxHalf: 24 },
  ];

  const px = 4;
  for (const tier of tiers) {
    for (let r = 0; r < tier.rows; r += 1) {
      const progress = r / Math.max(1, tier.rows - 1);
      const halfW = Math.max(4, Math.round((tier.maxHalf * progress) / px) * px);
      const y = tier.bottomY - (tier.rows - 1 - r) * px;

      ctx.fillStyle = "#062015";
      ctx.fillRect(-halfW - px, y, (halfW + px) * 2, px);
      ctx.fillStyle = "#0f4c35";
      ctx.fillRect(-halfW, y, halfW * 2, px);
      ctx.fillStyle = "#15803d";
      ctx.fillRect(-halfW + px, y, Math.max(px, Math.floor((halfW * 1.28) / px) * px), px);
      if (halfW >= 12) {
        ctx.fillStyle = "#22c55e";
        ctx.fillRect(-halfW + px, y, px * 2, px);
      }

      if (r >= tier.rows - 2) {
        ctx.fillStyle = "#e0f2fe";
        ctx.fillRect(-halfW, y, px * 3, px);
        ctx.fillRect(halfW - px * 3, y, px * 3, px);
        if (r === tier.rows - 1 && halfW >= 24) {
          ctx.fillStyle = "#bae6fd";
          ctx.fillRect(-Math.floor(halfW * 0.4), y, px * 3, px);
          ctx.fillRect(Math.floor(halfW * 0.2), y, px * 3, px);
        }
      }
    }
  }

  // Guirlanda dourada
  const garlandDots = [
    [-34, -30], [-22, -26], [-10, -24], [4, -26], [18, -30], [32, -34],
    [-26, -64], [-14, -60], [-2, -58], [10, -60], [24, -66],
    [-16, -94], [-4, -90], [8, -92], [18, -96],
  ];
  for (const [gx, gy] of garlandDots) {
    ctx.fillStyle = "#b45309";
    ctx.fillRect(gx - 2, gy - 2, 6, 4);
    ctx.fillStyle = "#f5d076";
    ctx.fillRect(gx - 2, gy - 2, 4, 2);
  }

  // Enfeites luminosos
  const ornaments = [
    { x: -30, y: -38, c: "#f43f5e", hi: "#ffe4e6" },
    { x: 24, y: -34, c: "#f5d076", hi: "#fffbeb" },
    { x: -8, y: -44, c: "#38bdf8", hi: "#e0f2fe" },
    { x: -20, y: -72, c: "#f5d076", hi: "#fffbeb" },
    { x: 16, y: -74, c: "#f43f5e", hi: "#ffe4e6" },
    { x: 2, y: -82, c: "#60a5fa", hi: "#eff6ff" },
    { x: -12, y: -102, c: "#38bdf8", hi: "#e0f2fe" },
    { x: 10, y: -106, c: "#f43f5e", hi: "#ffe4e6" },
    { x: 0, y: -124, c: "#f5d076", hi: "#fffbeb" },
  ];

  ornaments.forEach((orb, idx) => {
    const twinkle = 0.55 + Math.sin(game.tick * 0.1 + idx * 1.35) * 0.4;
    ctx.fillStyle = hexToRgba(orb.c, twinkle * 0.36);
    ctx.fillRect(orb.x - 6, orb.y - 6, 12, 12);
    ctx.fillStyle = "#0b1224";
    ctx.fillRect(orb.x - 4, orb.y - 4, 8, 8);
    ctx.fillStyle = orb.c;
    ctx.fillRect(orb.x - 3, orb.y - 3, 6, 6);
    ctx.fillStyle = orb.hi;
    ctx.fillRect(orb.x - 2, orb.y - 2, 2, 2);
  });

  // Presentinhos sob a árvore
  const miniGifts = [
    { x: -42, w: 18, h: 14, box: "#e11d48", hi: "#fb7185", rib: "#f5d076" },
    { x: -22, w: 14, h: 11, box: "#0284c7", hi: "#38bdf8", rib: "#ffffff" },
    { x: 20, w: 20, h: 15, box: "#1d4ed8", hi: "#60a5fa", rib: "#f5d076" },
  ];
  for (const g of miniGifts) {
    ctx.fillStyle = "#0b1224";
    ctx.fillRect(g.x - 2, -g.h - 2, g.w + 4, g.h + 2);
    ctx.fillStyle = g.box;
    ctx.fillRect(g.x, -g.h, g.w, g.h);
    ctx.fillStyle = g.hi;
    ctx.fillRect(g.x, -g.h, 4, g.h);
    ctx.fillStyle = g.rib;
    ctx.fillRect(g.x + Math.floor(g.w / 2) - 2, -g.h, 4, g.h);
    ctx.fillRect(g.x, -Math.floor(g.h / 2) - 1, g.w, 3);
    ctx.fillRect(g.x + Math.floor(g.w / 2) - 4, -g.h - 4, 8, 2);
  }

  const starY = -152;
  if (starLit) {
    const glow = 0.36 + Math.sin(game.tick * 0.1) * 0.18;
    ctx.fillStyle = `rgba(245, 208, 118, ${glow})`;
    ctx.beginPath();
    ctx.arc(0, starY, 26, 0, Math.PI * 2);
    ctx.fill();
    drawStarShape(0, starY, 15, 6, "#f5d076");
  } else {
    drawStarShape(0, starY, 11, 5, "rgba(245, 208, 118, 0.35)");
  }

  ctx.restore();
}

function drawAurora(biomeKey) {
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const ribbons = biomeKey === "christmas"
    ? [
        { yBase: 66, amp: 18, speed: 0.017, color: "#34d399", alpha: 0.14 },
        { yBase: 98, amp: 24, speed: 0.013, color: "#f5d076", alpha: 0.13 },
        { yBase: 124, amp: 16, speed: 0.02, color: "#60a5fa", alpha: 0.11 },
      ]
    : biomeKey === "aurora"
      ? [
          { yBase: 62, amp: 22, speed: 0.018, color: "#34d399", alpha: 0.17 },
          { yBase: 96, amp: 26, speed: 0.014, color: "#38bdf8", alpha: 0.15 },
          { yBase: 126, amp: 16, speed: 0.021, color: "#818cf8", alpha: 0.1 },
        ]
      : [
          { yBase: 72, amp: 16, speed: 0.016, color: "#38bdf8", alpha: 0.11 },
          { yBase: 108, amp: 20, speed: 0.012, color: "#818cf8", alpha: 0.09 },
        ];

  for (const r of ribbons) {
    const step = 10;
    for (let x = 0; x < WIDTH; x += step) {
      const wave =
        Math.sin(x * 0.008 + game.tick * r.speed) * r.amp +
        Math.cos(x * 0.016 - game.tick * r.speed * 0.7) * (r.amp * 0.45);
      const y = Math.round(r.yBase + wave);
      const colH = 42 + Math.round(Math.sin(x * 0.013 + game.tick * 0.02) * 14);
      const fade = Math.sin((x / WIDTH) * Math.PI);
      const grad = ctx.createLinearGradient(0, y - colH, 0, y + colH * 0.6);
      grad.addColorStop(0, "rgba(0,0,0,0)");
      grad.addColorStop(0.55, hexToRgba(r.color, r.alpha * fade));
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = grad;
      ctx.fillRect(x, y - colH, step, colH * 1.6);
    }
  }
  ctx.restore();
}

function drawMoonbeams(moonX, moonY) {
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const grad = ctx.createLinearGradient(moonX, moonY, moonX - 360, HEIGHT);
  grad.addColorStop(0, "rgba(186, 230, 253, 0.11)");
  grad.addColorStop(0.55, "rgba(96, 165, 250, 0.04)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(moonX - 36, moonY + 12);
  ctx.lineTo(moonX + 46, moonY + 28);
  ctx.lineTo(moonX - 180, HEIGHT);
  ctx.lineTo(moonX - 420, HEIGHT);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawMountainRange(factor, fillColor, snowColor, peaks) {
  const offset = -(game.player.x * factor) - game.tick * factor * 0.1;
  for (const peak of peaks) {
    const x = wrapX(peak.x + offset, -260, WIDTH + 260);
    const baseY = 448;
    const topY = baseY - peak.h;

    ctx.fillStyle = fillColor;
    ctx.beginPath();
    ctx.moveTo(x - peak.w / 2, baseY);
    ctx.lineTo(x, topY);
    ctx.lineTo(x + peak.w / 2, baseY);
    ctx.closePath();
    ctx.fill();

    // Lado iluminado pela lua
    ctx.fillStyle = "rgba(147, 197, 253, 0.08)";
    ctx.beginPath();
    ctx.moveTo(x, topY);
    ctx.lineTo(x + peak.w / 2, baseY);
    ctx.lineTo(x + peak.w * 0.06, baseY);
    ctx.closePath();
    ctx.fill();

    // Neve recortada no topo
    ctx.fillStyle = snowColor;
    ctx.beginPath();
    ctx.moveTo(x, topY);
    ctx.lineTo(x - peak.w * 0.17, topY + peak.h * 0.34);
    ctx.lineTo(x - peak.w * 0.05, topY + peak.h * 0.25);
    ctx.lineTo(x + peak.w * 0.04, topY + peak.h * 0.36);
    ctx.lineTo(x + peak.w * 0.17, topY + peak.h * 0.31);
    ctx.closePath();
    ctx.fill();
  }
}

function drawCathedralArches(factor) {
  const offset = -(game.player.x * factor) - game.tick * factor * 0.12;
  const baseY = 448;
  for (let i = 0; i < 6; i += 1) {
    const x = Math.round(wrapX(i * 210 + offset, -180, WIDTH + 180));
    // Pilar gótico
    ctx.fillStyle = "#181a42";
    ctx.fillRect(x, 184, 34, baseY - 184);
    ctx.fillStyle = "#26295e";
    ctx.fillRect(x + 4, 184, 6, baseY - 184);
    // Vitral ogival iluminado entre pilares
    const wx = x + 68;
    const wy = 236;
    const ww = 72;
    const wh = 128;
    ctx.fillStyle = "rgba(245, 208, 118, 0.14)";
    ctx.beginPath();
    ctx.arc(wx + ww / 2, wy + ww / 2, ww / 2, Math.PI, Math.PI * 2);
    ctx.lineTo(wx + ww, wy + wh);
    ctx.lineTo(wx, wy + wh);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(196, 181, 253, 0.26)";
    ctx.lineWidth = 2;
    ctx.stroke();
    // Grade do vitral
    ctx.beginPath();
    ctx.moveTo(wx + ww / 2, wy);
    ctx.lineTo(wx + ww / 2, wy + wh);
    ctx.moveTo(wx, wy + 58);
    ctx.lineTo(wx + ww, wy + 58);
    ctx.stroke();
  }
}

function drawPineSilhouette(x, baseY, h, color, snowColor) {
  for (let i = 0; i < 3; i += 1) {
    const ly = baseY - i * (h * 0.27);
    const lw = (h * 0.42) * (1 - i * 0.24);
    const lh = h * 0.42;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, ly - lh);
    ctx.lineTo(x - lw, ly);
    ctx.lineTo(x + lw, ly);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = snowColor;
    ctx.fillRect(Math.round(x - lw + 3), Math.round(ly - 2), Math.round((lw - 3) * 2), 2);
  }
}

function drawVillageLayer(biome, factor, wallColor, roofColor, houses) {
  const offset = -(game.player.x * factor) - game.tick * factor * 0.2;
  const baseY = 448;

  for (let idx = 0; idx < houses.length; idx += 1) {
    const house = houses[idx];
    const x = Math.round(wrapX(house.x + offset, -200, WIDTH + 140));
    const topY = baseY - house.h;

    if (house.pine) {
      drawPineSilhouette(x + house.w / 2, baseY, house.h, wallColor, "rgba(219, 234, 254, 0.22)");
      continue;
    }

    ctx.fillStyle = wallColor;
    ctx.fillRect(x, topY, house.w, house.h);

    if (house.chimney) {
      const cx = x + house.w - 22;
      const cy = topY - 26;
      ctx.fillStyle = roofColor;
      ctx.fillRect(cx, cy, 12, 22);
      ctx.fillStyle = "#dbeafe";
      ctx.fillRect(cx - 2, cy, 16, 3);
      for (let s = 0; s < 3; s += 1) {
        const phase = ((game.tick * 0.022) + s * 0.34 + idx * 0.19) % 1;
        const sx = cx + 4 + Math.sin(phase * 5 + idx) * 6 + phase * 10;
        const sy = cy - 4 - phase * 36;
        const size = 4 + Math.floor(phase * 5);
        ctx.fillStyle = `rgba(226, 232, 240, ${(1 - phase) * 0.22})`;
        ctx.fillRect(Math.round(sx), Math.round(sy), size, size);
      }
    }

    if (house.pitched) {
      ctx.fillStyle = roofColor;
      ctx.beginPath();
      ctx.moveTo(x - 6, topY + 2);
      ctx.lineTo(x + house.w / 2, topY - 24);
      ctx.lineTo(x + house.w + 6, topY + 2);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(224, 242, 254, 0.52)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x - 6, topY + 1);
      ctx.lineTo(x + house.w / 2, topY - 24);
      ctx.lineTo(x + house.w + 6, topY + 1);
      ctx.stroke();
    } else {
      ctx.fillStyle = "rgba(224, 242, 254, 0.26)";
      ctx.fillRect(x - 2, topY, house.w + 4, 4);
    }

    const cols = Math.max(1, Math.floor((house.w - 18) / 22));
    const rows = Math.max(1, Math.min(3, Math.floor((house.h - 24) / 28)));
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        if ((r + c + idx) % 3 === 2) continue;
        const wx = x + 12 + c * 22;
        const wy = topY + 14 + r * 26;
        const warm = (r + c + idx) % 2 === 0;
        ctx.fillStyle = warm ? "rgba(245, 208, 118, 0.52)" : hexToRgba(biome.glow, 0.25);
        ctx.fillRect(wx, wy, 10, 14);
        ctx.fillStyle = wallColor;
        ctx.fillRect(wx + 4, wy, 2, 14);
        ctx.fillRect(wx, wy + 6, 10, 2);
      }
    }
  }
}

function drawSkyLanterns() {
  for (const l of game.skyLanterns) {
    const lx = Math.round(l.x);
    const ly = Math.round(l.y);
    const r = 10 * l.scale;
    const glow = ctx.createRadialGradient(lx, ly, 1, lx, ly, r * 2.4);
    glow.addColorStop(0, "rgba(255, 220, 130, 0.45)");
    glow.addColorStop(1, "rgba(255, 180, 70, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(lx, ly, r * 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f5d076";
    ctx.fillRect(Math.round(lx - 3 * l.scale), Math.round(ly - 4 * l.scale), Math.ceil(6 * l.scale), Math.ceil(8 * l.scale));
    ctx.fillStyle = "#fffbeb";
    ctx.fillRect(Math.round(lx - 1.5 * l.scale), Math.round(ly - 1 * l.scale), Math.ceil(3 * l.scale), Math.ceil(4 * l.scale));
  }
}

function drawBackground(level) {
  ctx.imageSmoothingEnabled = false;
  const biomeKey = game.state === "menu" ? "christmas" : level.biome;
  const biome = BIOMES[biomeKey] || BIOMES.village;

  const gradient = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  gradient.addColorStop(0, biome.skyTop);
  gradient.addColorStop(0.55, biome.skyMid);
  gradient.addColorStop(1, biome.skyBot);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  drawAurora(biomeKey);

  // Estrelas cintilantes
  for (let i = 0; i < 52; i += 1) {
    const x = Math.round(((i * 173) + game.tick * 0.12) % WIDTH);
    const y = (i * 83) % 220;
    const twinkle = 0.35 + Math.sin(game.tick * 0.055 + i * 1.3) * 0.55;
    ctx.fillStyle = i % 4 === 0 ? `rgba(254, 243, 199, ${twinkle})` : `rgba(219, 234, 254, ${twinkle})`;
    if (i % 8 === 0) {
      ctx.fillRect(x - 2, y, 6, 2);
      ctx.fillRect(x, y - 2, 2, 6);
    } else {
      ctx.fillRect(x, y, 2, 2);
    }
  }

  // Lua cheia detalhada + feixes de luar
  const moonX = Math.round((game.state === "menu" ? 730 : 768) - game.player.x * 0.025);
  const moonY = Math.round(98 + Math.sin(game.tick * 0.012) * 3);
  drawMoonbeams(moonX, moonY);
  ctx.fillStyle = hexToRgba(biome.glow, 0.13);
  ctx.beginPath();
  ctx.arc(moonX, moonY, 96, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(254, 243, 199, 0.2)";
  ctx.beginPath();
  ctx.arc(moonX, moonY, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fef3c7";
  ctx.beginPath();
  ctx.arc(moonX, moonY, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fde68a";
  ctx.fillRect(moonX - 12, moonY - 8, 8, 6);
  ctx.fillRect(moonX + 6, moonY + 4, 10, 8);
  ctx.fillRect(moonX - 6, moonY + 10, 6, 6);

  if (biomeKey === "aurora" || biomeKey === "christmas") {
    drawSkyLanterns();
  }

  drawMountainRange(0.035, biome.mountain, "rgba(219, 234, 254, 0.22)", [
    { x: 110, w: 320, h: 175 },
    { x: 370, w: 380, h: 215 },
    { x: 670, w: 340, h: 185 },
    { x: 960, w: 360, h: 205 },
  ]);

  if (biomeKey === "cathedral") {
    drawCathedralArches(0.09);
  } else {
    drawVillageLayer(biome, 0.08, biome.villageFar, biome.roof, [
      { x: 20, w: 74, h: 112, pitched: true },
      { x: 110, w: 54, h: 118, pine: true },
      { x: 190, w: 86, h: 138, pitched: false },
      { x: 310, w: 60, h: 104, pine: true },
      { x: 390, w: 84, h: 124, pitched: true, chimney: true },
      { x: 520, w: 94, h: 150, pitched: false },
      { x: 650, w: 56, h: 114, pine: true },
      { x: 730, w: 92, h: 132, pitched: true, chimney: true },
      { x: 870, w: 72, h: 120, pitched: false },
    ]);

    drawVillageLayer(biome, 0.14, biome.villageNear, biome.roof, [
      { x: 40, w: 108, h: 92, pitched: true, chimney: true },
      { x: 210, w: 68, h: 96, pine: true },
      { x: 310, w: 118, h: 104, pitched: true, chimney: true },
      { x: 495, w: 96, h: 86, pitched: false },
      { x: 640, w: 114, h: 108, pitched: true, chimney: true },
      { x: 820, w: 70, h: 92, pine: true },
    ]);
  }

  ctx.fillStyle = "#040814";
  ctx.fillRect(0, 448, WIDTH, HEIGHT - 448);

  drawSnowflakes();
}

function drawSnowflakes() {
  for (const flake of game.snowflakes) {
    const fx = Math.round(flake.x);
    const fy = Math.round(flake.y);
    ctx.fillStyle = hexToRgba(flake.color, flake.alpha);
    if (flake.crystal) {
      ctx.fillRect(fx - 2, fy, 6, 2);
      ctx.fillRect(fx, fy - 2, 2, 6);
    } else {
      const s = flake.size > 2.5 ? 3 : 2;
      ctx.fillRect(fx, fy, s, s);
    }
  }
}

function wrapX(value, min, max) {
  const span = max - min;
  let result = value;
  while (result < min) result += span;
  while (result > max) result -= span;
  return result;
}

function drawFairyLights(x, y, width) {
  const colors = ["#f43f5e", "#f5d076", "#34d399", "#38bdf8"];
  const spacing = 20;
  const count = Math.max(2, Math.floor((width - 10) / spacing));
  ctx.strokeStyle = "rgba(226, 232, 240, 0.22)";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(x + 6, y);
  for (let i = 0; i <= count; i += 1) {
    const lx = x + 6 + (i * (width - 12)) / count;
    ctx.lineTo(lx, y + (i % 2 === 0 ? 1 : 5));
  }
  ctx.stroke();

  for (let i = 0; i <= count; i += 1) {
    const lx = Math.round(x + 6 + (i * (width - 12)) / count);
    const ly = Math.round(y + (i % 2 === 0 ? 2 : 6));
    const col = colors[(i + Math.floor(x / 17)) % colors.length];
    const glow = 0.55 + Math.sin(game.tick * 0.08 + i * 1.15) * 0.35;
    ctx.fillStyle = hexToRgba(col, glow * 0.38);
    ctx.fillRect(lx - 4, ly - 4, 8, 8);
    ctx.fillStyle = col;
    ctx.fillRect(lx - 2, ly - 2, 4, 4);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(lx - 1, ly - 1, 1, 1);
  }
}

function drawLevel(level) {
  if (level.treePos) {
    drawChristmasTree(level.treePos.x, level.treePos.y, 0.94, game.endingUnlocked);
  }

  for (const platform of level.platforms) {
    drawPlatform(platform, level);
  }

  for (const hazard of level.hazards) {
    drawHazard(hazard);
  }

  if (level.trampolines) {
    for (const tramp of level.trampolines) {
      drawTrampoline(tramp);
    }
  }

  if (level.powerUp && !level.powerUp.collected) {
    drawDoubleJumpPowerUp(level.powerUp);
  }

  if (level.refreshCrystals) {
    for (const crystal of level.refreshCrystals) {
      drawRefreshCrystal(crystal);
    }
  }

  drawCheckpoint(level.checkpoint);

  for (const heart of level.hearts) {
    if (!game.collectedHearts.has(heart.id)) {
      drawCollectibleHeart(heart);
    }
  }

  if (!game.collectedKey) {
    drawKey(level.key);
  }

  drawGoal(level.goal);
  drawPlayer(getRenderedPlayer());

  for (const flash of game.flashes) {
    const ratio = Math.max(0, Math.min(1, flash.life / (flash.maxLife || 24)));
    ctx.strokeStyle = hexToRgba(flash.color, ratio * 0.88);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(flash.x, flash.y, flash.radius, 0, Math.PI * 2);
    ctx.stroke();
  }

  for (const particle of game.particles) {
    if (particle.shape === "heart") {
      drawHeartShape(particle.x, particle.y, particle.radius * 1.4, particle.color);
    } else {
      const s = Math.max(2, Math.round(particle.radius * 1.6));
      ctx.fillStyle = particle.color;
      ctx.fillRect(Math.round(particle.x - s / 2), Math.round(particle.y - s / 2), s, s);
    }
  }

  ctx.textAlign = "center";
  ctx.font = `700 15px ${FONT}`;
  for (const ft of game.floatingTexts) {
    const alpha = Math.max(0, Math.min(1, ft.life / ft.maxLife));
    ctx.fillStyle = hexToRgba(ft.color, alpha);
    ctx.fillText(ft.text, ft.x, ft.y);
  }
  ctx.textAlign = "left";

  if (game.messageTimer > 0 && game.message) {
    drawCenteredBanner(game.message);
  }
}

function drawPlatform(platform, level) {
  if (platform.falling && platform.fallState === "gone") {
    // Contorno fantasma pontilhado mostrando que a ponte de neve volta em breve
    ctx.save();
    ctx.strokeStyle = "rgba(186, 230, 253, 0.25)";
    ctx.setLineDash([5, 5]);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(platform.x + 2, platform.y + 2, platform.width - 4, platform.height - 4);
    ctx.restore();
    return;
  }

  const biome = getBiome(level);
  const shakeX = platform.falling && platform.fallState === "shaking" ? Math.round(Math.sin(game.tick * 1.8) * 2.5) : 0;
  const x = Math.round(platform.x + shakeX);
  const y = Math.round(platform.y);
  const w = Math.round(platform.width);
  const h = Math.round(platform.height);

  // Contorno 16-bit
  ctx.fillStyle = "#060b18";
  ctx.fillRect(x - 2, y - 2, w + 4, h + 4);

  if (platform.moving) {
    ctx.fillStyle = "#16335b";
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = "#0284c7";
    ctx.fillRect(x + 2, y + 6, w - 4, h - 8);
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(x + 4, y + 8, w - 8, 3);
    for (let rx = x + 12; rx < x + w - 12; rx += 22) {
      ctx.fillStyle = "#f5d076";
      ctx.fillRect(rx, y + 9, 8, 4);
    }
  } else if (platform.falling) {
    // Ponte de neve frágil (azul-gelo claro com rachaduras)
    ctx.fillStyle = platform.fallState === "shaking" ? "#7dd3fc" : "#38bdf8";
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = "#bae6fd";
    ctx.fillRect(x + 2, y + 4, w - 4, 6);
    ctx.fillStyle = "#0369a1";
    ctx.fillRect(x, y + h - 4, w, 4);
    // Rachaduras sutis
    ctx.fillStyle = "#0c4a6e";
    for (let cx = x + 18; cx < x + w - 14; cx += 28) {
      ctx.fillRect(cx, y + 6, 2, 6);
      ctx.fillRect(cx + 2, y + 10, 4, 2);
    }
  } else {
    // Alvenaria detalhada por bioma
    ctx.fillStyle = biome.brick;
    ctx.fillRect(x, y, w, h);
    const brickW = 16;
    const brickH = 10;
    for (let by = y + 6; by < y + h - 2; by += brickH) {
      const rowIdx = Math.floor((by - y) / brickH);
      const startOffset = (rowIdx % 2) * 8;
      ctx.fillStyle = biome.brickLine;
      ctx.fillRect(x, by, w, 2);
      for (let bx = x + startOffset; bx < x + w - 2; bx += brickW) {
        ctx.fillStyle = biome.brickLine;
        ctx.fillRect(bx, by, 2, Math.min(brickH, y + h - by));
        if ((bx + by) % 3 === 0 && bx + 10 < x + w) {
          ctx.fillStyle = biome.brickLight;
          ctx.fillRect(bx + 3, by + 3, 6, 3);
        }
      }
    }
    if (h <= 24) {
      ctx.fillStyle = biome.brickLine;
      ctx.fillRect(x, y + h - 3, w, 3);
    }
  }

  // Neve fofa no topo
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(x, y - 2, w, 5);
  ctx.fillStyle = "#dbeafe";
  ctx.fillRect(x + 2, y + 2, w - 4, 3);
  for (let sx = x + 4; sx < x + w - 8; sx += 14) {
    const drop = Math.floor(sx / 14) % 2 === 0 ? 4 : 2;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(sx, y + 3, 8, drop);
    ctx.fillStyle = "#93c5fd";
    ctx.fillRect(sx + 1, y + 3 + drop, 6, 2);
  }

  if (h <= 24 && !platform.falling) {
    for (let ix = x + 14; ix < x + w - 14; ix += 32) {
      ctx.fillStyle = "#bae6fd";
      ctx.fillRect(ix, y + h + 1, 4, 5);
      ctx.fillStyle = "#e0f2fe";
      ctx.fillRect(ix + 1, y + h + 6, 2, 4);
    }
    drawFairyLights(x, y + h, w);
  }
}

function drawTrampoline(tramp) {
  const squishOffset = Math.round(tramp.squish * 7);
  const x = Math.round(tramp.x - tramp.squish * 3);
  const y = Math.round(tramp.y + squishOffset);
  const w = Math.round(tramp.width + tramp.squish * 6);
  const h = Math.round(tramp.height - squishOffset);

  ctx.fillStyle = "rgba(245, 208, 118, 0.2)";
  ctx.fillRect(x - 4, y - 6, w + 8, h + 8);
  ctx.fillStyle = "#080c1c";
  ctx.fillRect(x - 2, y - 2, w + 4, h + 4);

  ctx.fillStyle = tramp.box || "#e11d48";
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
  ctx.fillRect(x, y, 6, h);
  ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
  ctx.fillRect(x + w - 6, y, 6, h);

  ctx.fillStyle = tramp.box || "#e11d48";
  ctx.fillRect(x - 2, y, w + 4, 7);
  ctx.fillStyle = "rgba(255, 255, 255, 0.24)";
  ctx.fillRect(x - 2, y, w + 4, 2);

  ctx.fillStyle = tramp.ribbon || "#f5d076";
  ctx.fillRect(x + Math.floor(w / 2) - 4, y, 8, h);
  ctx.fillRect(x, y + Math.floor(h / 2) - 2, w, 5);
  ctx.fillStyle = "#fffbeb";
  ctx.fillRect(x + Math.floor(w / 2) - 2, y, 2, h);

  const mid = x + Math.floor(w / 2);
  ctx.fillStyle = "#080c1c";
  ctx.fillRect(mid - 12, y - 8, 24, 8);
  ctx.fillStyle = tramp.ribbon || "#f5d076";
  ctx.fillRect(mid - 10, y - 6, 8, 5);
  ctx.fillRect(mid + 2, y - 6, 8, 5);
  ctx.fillStyle = "#fffbeb";
  ctx.fillRect(mid - 2, y - 5, 4, 4);

  const bob = Math.round(Math.sin(game.tick * 0.14) * 3);
  ctx.fillStyle = "#f5d076";
  ctx.fillRect(mid - 2, y - 20 + bob, 4, 2);
  ctx.fillRect(mid - 4, y - 18 + bob, 8, 2);
  ctx.fillRect(mid - 6, y - 16 + bob, 12, 2);
}

function drawCollectibleHeart(heart) {
  const bob = Math.sin(game.tick * 0.09 + heart.x * 0.05) * 4;
  const pulse = 1 + Math.sin(game.tick * 0.12 + heart.y) * 0.08;
  const hx = Math.round(heart.x);
  const hy = Math.round(heart.y + bob);
  ctx.fillStyle = "rgba(244, 63, 94, 0.24)";
  ctx.beginPath();
  ctx.arc(hx, hy, 15 * pulse, 0, Math.PI * 2);
  ctx.fill();
  drawHeartShape(hx, hy, 10.5 * pulse, "#f43f5e");
}

function drawHazard(hazard) {
  const spikeWidth = 18;
  const count = Math.floor(hazard.width / spikeWidth);
  for (let i = 0; i < count; i += 1) {
    const x = Math.round(hazard.x + i * spikeWidth);
    const y = Math.round(hazard.y);
    const h = Math.round(hazard.height);

    ctx.fillStyle = "#240a18";
    ctx.beginPath();
    ctx.moveTo(x - 1, y + h);
    ctx.lineTo(x + spikeWidth / 2, y - 2);
    ctx.lineTo(x + spikeWidth + 1, y + h);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#fb7185";
    ctx.beginPath();
    ctx.moveTo(x + 1, y + h);
    ctx.lineTo(x + spikeWidth / 2, y + 1);
    ctx.lineTo(x + spikeWidth / 2, y + h);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#be123c";
    ctx.beginPath();
    ctx.moveTo(x + spikeWidth / 2, y + 1);
    ctx.lineTo(x + spikeWidth - 1, y + h);
    ctx.lineTo(x + spikeWidth / 2, y + h);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x + Math.floor(spikeWidth / 2) - 1, y + 2, 2, 4);
  }
}

function drawCheckpoint(checkpoint) {
  if (!checkpoint) return;
  const active = game.activeCheckpoint === checkpoint;
  const x = Math.round(checkpoint.x);
  const y = Math.round(checkpoint.y);
  const h = Math.round(checkpoint.height);

  ctx.fillStyle = "#080c1c";
  ctx.fillRect(x + 8, y - 4, 8, h + 4);
  ctx.fillStyle = "#475569";
  ctx.fillRect(x + 10, y - 2, 4, h + 2);
  ctx.fillStyle = "#94a3b8";
  ctx.fillRect(x + 10, y - 2, 2, h);
  ctx.fillStyle = "#334155";
  ctx.fillRect(x + 5, y + h - 6, 14, 6);

  const lanternY = y - 10;
  if (active) {
    const glow = 0.35 + Math.sin(game.tick * 0.1) * 0.16;
    const halo = ctx.createRadialGradient(x + 12, lanternY + 4, 2, x + 12, lanternY + 4, 28);
    halo.addColorStop(0, `rgba(245, 208, 118, ${glow})`);
    halo.addColorStop(1, "rgba(245, 208, 118, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(x + 12, lanternY + 4, 28, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#080c1c";
  ctx.fillRect(x + 4, lanternY - 4, 16, 16);
  ctx.fillStyle = active ? "#f5d076" : "#475569";
  ctx.fillRect(x + 6, lanternY - 2, 12, 12);
  if (active) {
    ctx.fillStyle = "#fffbeb";
    ctx.fillRect(x + 8, lanternY, 6, 6);
  }
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(x + 3, lanternY - 6, 18, 3);

  ctx.fillStyle = active ? "#34d399" : "#f43f5e";
  ctx.fillRect(x + 16, y + 8, 12, 8);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(x + 18, y + 10, 4, 4);
}

function drawKey(key) {
  const bob = Math.round(Math.sin(game.tick * 0.09) * 5);
  const kx = Math.round(key.x);
  const ky = Math.round(key.y + bob);

  if (key.isStar) {
    const glow = 0.34 + Math.sin(game.tick * 0.12) * 0.16;
    ctx.fillStyle = `rgba(245, 208, 118, ${glow})`;
    ctx.beginPath();
    ctx.arc(kx + 12, ky + 12, 24, 0, Math.PI * 2);
    ctx.fill();
    drawStarShape(kx + 12, ky + 12, 15, 6, "#f5d076");
    return;
  }

  ctx.fillStyle = hexToRgba(key.color, 0.25);
  ctx.beginPath();
  ctx.arc(kx + 18, ky + 9, 20, 0, Math.PI * 2);
  ctx.fill();

  drawPixelGrid(
    PIXEL_KEY_GRID,
    { k: "#181028", W: "#ffffff", Y: key.color, G: key.color === "#93c5fd" ? "#2563eb" : "#d97706" },
    kx,
    ky,
    2
  );
}

function drawGoal(goal) {
  const gx = Math.round(goal.x);
  const gy = Math.round(goal.y);
  const gw = Math.round(goal.width);
  const gh = Math.round(goal.height);

  if (goal.type === "portal") {
    const unlocked = game.collectedKey;
    const glow = 0.2 + Math.sin(game.tick * 0.09) * 0.08;

    if (unlocked) {
      drawChromaticGlow(gx + gw / 2, gy + gh / 2, Math.max(gw, gh) + 20, "#38bdf8", 0.22 + glow * 0.15);
    }

    ctx.fillStyle = "#080c1c";
    ctx.fillRect(gx - 6, gy - 8, gw + 12, gh + 8);
    ctx.fillStyle = "#2b3a66";
    ctx.fillRect(gx - 4, gy - 6, gw + 8, gh + 6);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(gx - 5, gy - 8, gw + 10, 4);

    ctx.fillStyle = unlocked ? "#092647" : "#111930";
    ctx.fillRect(gx + 2, gy + 2, gw - 4, gh - 2);

    if (unlocked) {
      const rings = ["#38bdf8", "#60a5fa", "#c4b5fd", "#fef08a"];
      for (let i = 0; i < 4; i += 1) {
        const inset = 4 + i * 4;
        const pulse = Math.round(Math.sin(game.tick * 0.14 - i * 0.9) * 2);
        ctx.strokeStyle = rings[i];
        ctx.lineWidth = 2;
        ctx.strokeRect(gx + inset + pulse, gy + inset, Math.max(4, gw - inset * 2 - pulse * 2), Math.max(6, gh - inset * 2));
      }
      drawStarShape(gx + gw / 2, gy - 12, 8, 3.5, "#f5d076");
    } else {
      ctx.fillStyle = "#64748b";
      ctx.fillRect(gx + gw / 2 - 5, gy + gh / 2 - 2, 10, 8);
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 2;
      ctx.strokeRect(gx + gw / 2 - 3, gy + gh / 2 - 7, 6, 6);
    }
    return;
  }

  // Globo de neve mágico do resgate final (pés do garoto firmemente apoiados na base do globo!)
  const hugging = game.state === "cutscene" && game.cutsceneTimer > 70;
  drawBoy(gx + (hugging ? 26 : 18), gy + gh - 8, hugging);

  if (game.endingUnlocked) {
    const glow = 0.2 + Math.sin(game.tick * 0.1) * 0.1;
    if (game.cageOpenProgress < 0.95) {
      ctx.strokeStyle = hexToRgba("#f5d076", 1 - game.cageOpenProgress);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(gx + gw / 2, gy + gh - 56, 54 + game.cageOpenProgress * 22, Math.PI, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = "#b45309";
    ctx.fillRect(gx - 4, gy + gh - 8, gw + 8, 8);
    ctx.fillStyle = `rgba(245, 208, 118, ${0.7 + glow})`;
    ctx.fillRect(gx, gy + gh - 6, gw, 4);
    if (hugging) {
      drawHeartShape(gx + 34, gy + 54 + Math.sin(game.tick * 0.14) * 4, 11, "#f43f5e");
    }
    return;
  }

  const cx = gx + gw / 2;
  const cy = gy + gh - 46;
  const r = 46;

  ctx.fillStyle = "rgba(186, 230, 253, 0.16)";
  ctx.beginPath();
  ctx.arc(cx, cy, r, Math.PI, Math.PI * 2);
  ctx.lineTo(cx + r, gy + gh - 8);
  ctx.lineTo(cx - r, gy + gh - 8);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "rgba(186, 230, 253, 0.78)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, r, Math.PI, Math.PI * 2);
  ctx.lineTo(cx + r, gy + gh - 8);
  ctx.lineTo(cx - r, gy + gh - 8);
  ctx.closePath();
  ctx.stroke();

  ctx.fillStyle = "rgba(255, 255, 255, 0.48)";
  ctx.fillRect(cx - 28, cy - 26, 6, 14);
  ctx.fillRect(cx - 22, cy - 34, 8, 5);

  ctx.fillStyle = "#451a03";
  ctx.fillRect(gx - 6, gy + gh - 10, gw + 12, 10);
  ctx.fillStyle = "#d97706";
  ctx.fillRect(gx - 4, gy + gh - 8, gw + 8, 8);
  ctx.fillStyle = "#f5d076";
  ctx.fillRect(gx, gy + gh - 6, gw, 3);
}

// ============================================================================
// SPRITES PIXEL ART DETALHADOS (DUDA OLHOS AZUIS + CABELO COM FÍSICA CELESTE)
// ============================================================================
const DUDA_PALETTE = {
  k: "#0e0a1a",
  R: "#dc2626",
  r: "#f87171",
  W: "#ffffff",
  w: "#cbd5e1",
  H: "#b45309",
  h: "#ea580c",
  l: "#fb923c",
  S: "#fde2d6",
  s: "#f2bfa8",
  p: "#fb7185",
  B: "#1d4ed8",
  b: "#38bdf8",
  C: "#e11d48",
  c: "#fb7185",
  J: "#191c33",
  j: "#2e355c",
  P: "#f43f5e",
  t: "#292d4a",
};

const DUDA_IDLE = [
  "......kkkk........",
  "....kkRRrrkk......",
  "..kkWWkRRRRkk.....",
  "..kWWkRRRRRRk.....",
  "...kkWWWWWWWWk....",
  "...kWWWWWWwwwWk...",
  "..kklhhhhhlhhk....",
  ".kHhlhhhhhllhhk...",
  ".kHhSSSSSSShhhk...",
  ".kHhSWBSWBSshk....",
  ".kHhSBbSBbSshk....",
  ".kHhpSSSSSpSk.....",
  ".kHHkCCCCCCk......",
  ".kHHkCcCCCcCk.....",
  ".kHkkJJPJJJkk.....",
  ".kHkJJPPPJjJk.....",
  "..kkJJJPJJjJk.....",
  "...kJJJJJJjJk.....",
  "...kJJJJJJJkk.....",
  "...kJJk..kJJk.....",
  "...kJJk..kJJk.....",
  "...kttk..kttk.....",
  "...kWWk..kWWk.....",
  "...kkkk..kkkk.....",
];

const DUDA_BLINK = [
  "......kkkk........",
  "....kkRRrrkk......",
  "..kkWWkRRRRkk.....",
  "..kWWkRRRRRRk.....",
  "...kkWWWWWWWWk....",
  "...kWWWWWWwwwWk...",
  "..kklhhhhhlhhk....",
  ".kHhlhhhhhllhhk...",
  ".kHhSSSSSSShhhk...",
  ".kHhSSSSSSSshk....",
  ".kHhSkkSkkSshk....",
  ".kHhpSSSSSpSk.....",
  ".kHHkCCCCCCk......",
  ".kHHkCcCCCcCk.....",
  ".kHkkJJPJJJkk.....",
  ".kHkJJPPPJjJk.....",
  "..kkJJJPJJjJk.....",
  "...kJJJJJJjJk.....",
  "...kJJJJJJJkk.....",
  "...kJJk..kJJk.....",
  "...kJJk..kJJk.....",
  "...kttk..kttk.....",
  "...kWWk..kWWk.....",
  "...kkkk..kkkk.....",
];

const DUDA_RUN_A = [
  "......kkkk........",
  "....kkRRrrkk......",
  ".kkWWkkRRRRkk.....",
  ".kWWkRRRRRRRk.....",
  "...kkWWWWWWWWk....",
  "...kWWWWWWwwwWk...",
  "..kklhhhhhlhhk....",
  ".kHhlhhhhhllhhk...",
  "kHHhSSSSSSShhhk...",
  "kHhhSWBSWBSshk....",
  "kHhhSBbSBbSshk....",
  ".kHhpSSSSSpSk.....",
  "kCCkkCCCCCCk......",
  "kCckkCcCCCcCk.....",
  ".kk.kJJPJJJkk.....",
  "...kJJPPPJjJk.....",
  "...kJJJPJJjJk.....",
  "...kJJJJJJjJk.....",
  "..kJJk....kJJk....",
  "..kttk.....kJJk...",
  "..kWWk.....kttk...",
  "..kkkk.....kWWk...",
  "...........kkkk...",
  "..................",
];

const DUDA_RUN_B = [
  "......kkkk........",
  "....kkRRrrkk......",
  "..kkWWkRRRRkk.....",
  "..kWWkRRRRRRk.....",
  "...kkWWWWWWWWk....",
  "...kWWWWWWwwwWk...",
  "..kklhhhhhlhhk....",
  ".kHhlhhhhhllhhk...",
  "kHHhSSSSSSShhhk...",
  ".kHhSWBSWBSshk....",
  ".kHhSBbSBbSshk....",
  ".kHhpSSSSSpSk.....",
  ".kCkkCCCCCCk......",
  ".kCkkCcCCCcCk.....",
  "..kkJJJPJJJkk.....",
  "...kJJPPPJjJk.....",
  "...kJJJPJJjJk.....",
  "...kJJJJJJjJk.....",
  "....kJJkkJJk......",
  "....kJJkkJJk......",
  "....kttkkttk......",
  "....kWWkkWWk......",
  "....kkkkkkkk......",
  "..................",
];

const DUDA_JUMP = [
  "......kkkk........",
  "....kkRRrrkk......",
  ".kkWWkkRRRRkk.....",
  ".kWWkRRRRRRRk.....",
  "...kkWWWWWWWWk....",
  "...kWWWWWWwwwWk...",
  "..kklhhhhhlhhk....",
  ".kHhlhhhhhllhhk...",
  "kHHhSSSSSSShhhk...",
  "kHhhSWBSWBSshk....",
  "kHhhSBbSBbSshk....",
  ".kHhpSSSSSpSk.....",
  "kCCkkCCCCCCk......",
  "kCckkCcCCCcCk.....",
  "..kkJJJPJJJkk.....",
  "..kJJJPPPJjJkk....",
  "..kkJJJPJJjJkk....",
  "...kJJJJJJjJk.....",
  "..kJJk...kJJk.....",
  "..kttk...kttk.....",
  "..kWWk...kWWk.....",
  "..kkkk...kkkk.....",
  "..................",
  "..................",
];

const FELIPE_PALETTE = {
  k: "#0e0a1a",
  R: "#dc2626",
  r: "#f87171",
  W: "#ffffff",
  w: "#cbd5e1",
  H: "#111322",
  h: "#262b47",
  M: "#e11d48",
  m: "#fb7185",
  S: "#f3d4c4",
  s: "#dfbaa6",
  G: "#7dd3fc",
  g: "#e0f2fe",
  E: "#0f172a",
  b: "#4a3843",
  L: "#fb7185",
  V: "#16a34a",
  Y: "#f5d076",
  J: "#161a30",
  j: "#2e355c",
  P: "#f43f5e",
};

const FELIPE_IDLE = [
  "......kkkk........",
  "....kkRRrrkk......",
  "..kkWWkRRRRkk.....",
  "..kWWkRRRRRRk.....",
  "...kkWWWWWWWWk....",
  "...kWWWWWWwwwWk...",
  "..kkHHhhHHHHkk....",
  ".kHHhHHHHHHhHHk...",
  ".kMHSSSSSSSSHMk...",
  ".kMmGGkGGkGGmMk...",
  ".kMkGgEgGgEgkMk...",
  ".kMkGGkGGkGGkMk...",
  "..kSSbbbbbbSSk....",
  "...kSSbbbbSSk.....",
  "..kkVVVVVVVVkk....",
  ".kJJVVVVVVYYJJk...",
  ".kJJJJJPPJJYJJk...",
  ".kJjJJJPPJJYJJk...",
  ".kJjJJJPPJJJJJk...",
  "..kJJJJPPJJJJk....",
  "..kJJJJJJJJJJk....",
  "..kJJJk..kJJJk....",
  "..kJJJk..kJJJk....",
  "..kJJJk..kJJJk....",
  "..kjjjk..kjjjk....",
  "..kkkkk..kkkkk....",
];

const FELIPE_HAPPY = [
  "......kkkk........",
  "....kkRRrrkk......",
  "..kkWWkRRRRkk.....",
  "..kWWkRRRRRRk.....",
  "...kkWWWWWWWWk....",
  "...kWWWWWWwwwWk...",
  "..kkHHhhHHHHkk....",
  ".kHHhHHHHHHhHHk...",
  ".kMHSSSSSSSSHMk...",
  ".kMmGGkGGkGGmMk...",
  ".kMkGgEgGgEgkMk...",
  ".kMkGGkGGkGGkMk...",
  "..kSSbLLLLbSSk....",
  "...kSSbbbbSSk.....",
  "..kkVVVVVVVVkk....",
  ".kJJVVVVVVYYJJk...",
  ".kJJJJJPPJJYJJk...",
  ".kJjJJJPPJJYJJk...",
  ".kJjJJJPPJJJJJk...",
  "..kJJJJPPJJJJk....",
  "..kJJJJJJJJJJk....",
  "..kJJJk..kJJJk....",
  "..kJJJk..kJJJk....",
  "..kJJJk..kJJJk....",
  "..kjjjk..kjjjk....",
  "..kkkkk..kkkkk....",
];

function drawDoubleJumpPowerUp(pu) {
  const bob = Math.sin(game.tick * 0.08) * 5;
  const px = Math.round(pu.x);
  const py = Math.round(pu.y + bob);
  const pulse = 1 + Math.sin(game.tick * 0.1) * 0.12;

  // Aura ciano + dourada
  const glow = ctx.createRadialGradient(px, py, 3, px, py, 28 * pulse);
  glow.addColorStop(0, "rgba(56, 189, 248, 0.55)");
  glow.addColorStop(0.55, "rgba(245, 208, 118, 0.22)");
  glow.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(px, py, 28 * pulse, 0, Math.PI * 2);
  ctx.fill();

  // Asinhas pixel art + núcleo dourado
  const wingGrid = [
    "kk...........kk",
    "kWWk.......kWWk",
    "kWCCk.kkk.kCCWk",
    ".kWCCkWYYkCCWk.",
    "..kWCCkYYkCCWk.",
    "...kkCkYYkCkk..",
    ".....kkYYkk....",
    ".......kk......",
  ];
  const wingPal = { k: "#0c1428", W: "#ffffff", C: "#38bdf8", Y: "#f5d076" };
  drawPixelGrid(wingGrid, wingPal, px - 15, py - 8, 2);

  // Etiqueta discreta acima do altar
  ctx.save();
  ctx.textAlign = "center";
  ctx.font = `700 10px ${FONT}`;
  ctx.fillStyle = "#f5d076";
  ctx.fillText("PULO DUPLO", px, py - 18);
  ctx.restore();
}

function drawRefreshCrystal(c) {
  const cx = Math.round(c.x);
  const cy = Math.round(c.y + Math.sin(game.tick * 0.09 + c.x * 0.04) * 3);

  if (c.cooldown > 0) {
    // Contorno pontilhado enquanto recarrega
    ctx.save();
    ctx.strokeStyle = "rgba(125, 211, 252, 0.35)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 10);
    ctx.lineTo(cx + 8, cy);
    ctx.lineTo(cx, cy + 10);
    ctx.lineTo(cx - 8, cy);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
    return;
  }

  ctx.fillStyle = "rgba(56, 189, 248, 0.25)";
  ctx.beginPath();
  ctx.arc(cx, cy, 16, 0, Math.PI * 2);
  ctx.fill();

  const crystalGrid = [
    "....k....",
    "...kWk...",
    "..kWCCk..",
    ".kWCCCbk.",
    "kWCCCCbbk",
    ".kCCCbbk.",
    "..kCbbk..",
    "...kbk...",
    "....k....",
  ];
  drawPixelGrid(crystalGrid, { k: "#082f49", W: "#ffffff", C: "#38bdf8", b: "#0284c7" }, cx - 9, cy - 9, 2);
}

function drawPlayer(player, customScale = 1) {
  const running = player.grounded && Math.abs(player.vx) > 0.3;
  const airborne = !player.grounded;
  const runToggle = Math.floor(game.tick / 7) % 2 === 0;
  const blink = !airborne && !running && Math.floor(game.tick / 26) % 8 === 0;
  const squash = player.squashTimer ? (player.squashTimer / 8) * 0.1 : 0;
  // Respiração sutil ancorada na sola das botas (ZERO levitação no chão!)
  const breathe = !airborne && !running ? Math.sin(game.tick * 0.07) * 0.016 : 0;

  // Cauda de cabelo ruivo com física dinâmica (estilo Madeline em Celeste!)
  if (player.hairNodes && customScale === 1) {
    for (let i = player.hairNodes.length - 1; i >= 0; i -= 1) {
      const node = player.hairNodes[i];
      const r = 6 - i * 1.1;
      ctx.fillStyle = "#0e0a1a";
      ctx.fillRect(Math.round(node.x - r - 1), Math.round(node.y - r - 1), Math.round(r * 2 + 2), Math.round(r * 2 + 2));
      ctx.fillStyle = i < 2 ? "#ea580c" : "#c2410c";
      ctx.fillRect(Math.round(node.x - r), Math.round(node.y - r), Math.round(r * 2), Math.round(r * 2));
      if (i === 0) {
        ctx.fillStyle = "#fb923c";
        ctx.fillRect(Math.round(node.x - r + 1), Math.round(node.y - r + 1), 4, 3);
      }
    }
  }

  let sprite = DUDA_IDLE;
  if (airborne) sprite = DUDA_JUMP;
  else if (running) sprite = runToggle ? DUDA_RUN_A : DUDA_RUN_B;
  else if (blink) sprite = DUDA_BLINK;

  const px = 2.25 * customScale;
  const spriteW = 18 * px;
  // Trim trailing empty rows on run/jump so boots ALWAYS rest flush at y = 0!
  let bottomRow = sprite.length;
  while (bottomRow > 1 && /^[\.\s]+$/.test(sprite[bottomRow - 1])) {
    bottomRow -= 1;
  }
  const spriteH = bottomRow * px;

  ctx.save();
  ctx.translate(Math.round(player.x + player.width / 2), Math.round(player.y + player.height));
  ctx.scale((player.facing < 0 ? -1 : 1) * (1 + squash), 1 - squash + breathe);
  drawPixelGrid(sprite, DUDA_PALETTE, -spriteW / 2, -spriteH, px);
  ctx.restore();
}

function drawBoy(x, bottomY, happy = false, customScale = 1) {
  const px = 2.55 * customScale;
  const sprite = happy ? FELIPE_HAPPY : FELIPE_IDLE;
  const spriteH = sprite.length * px;
  // Respiração sutil ancorada nos pés (ZERO levitação!)
  const breathe = Math.sin(game.tick * 0.06) * 0.015;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(bottomY));
  ctx.scale(1, 1 + breathe);
  drawPixelGrid(sprite, FELIPE_PALETTE, 0, -spriteH, px);
  ctx.restore();
}

function storePlayerPreviousPosition() {
  game.player.prevX = game.player.x;
  game.player.prevY = game.player.y;
}

function getRenderedPlayer() {
  const alpha = Math.max(0, Math.min(1, frameAccumulator / FRAME_UNIT));
  return {
    ...game.player,
    x: game.player.prevX + (game.player.x - game.player.prevX) * alpha,
    y: game.player.prevY + (game.player.y - game.player.prevY) * alpha,
  };
}

// ============================================================================
// CENA DO MENU PRINCIPAL, HUD ESTILO KINGDOM HEARTS, CUTSCENE & VITÓRIA
// ============================================================================
function drawMenuScene() {
  // Vitral giratório Station of Awakening na direita (composição assimétrica KH!)
  drawStainedGlassRosette(710, 240, 178, 0.34);

  // Penhasco nevado na direita onde Duda e Felipe aguardam com os pés firmes no chão
  drawPlatform({ x: 542, y: 404, width: 422, height: 140 }, levels[9]);
  drawChristmasTree(792, 404, 1.08, true);
  drawPlayer({ x: 604, y: 352, width: 28, height: 52, facing: 1, grounded: true, vx: 0 }, 1.28);
  drawBoy(674, 404, true, 1.22);

  // Coração sutil pulsando entre os dois
  const hPulse = 1 + Math.sin(game.tick * 0.08) * 0.1;
  drawHeartShape(658, 304 + Math.sin(game.tick * 0.07) * 4, 8 * hPulse, "#f43f5e");
}

function drawHud(level) {
  const biome = getBiome(level);

  // Barra de status KH no canto superior esquerdo (chanfrada, azul-real, borda prata)
  const hudWidth = game.doubleJumpUnlocked ? 364 : 318;
  ctx.save();
  ctx.fillStyle = "rgba(4, 14, 36, 0.84)";
  ctx.beginPath();
  ctx.moveTo(14, 12);
  ctx.lineTo(hudWidth, 12);
  ctx.lineTo(hudWidth - 16, 74);
  ctx.lineTo(14, 74);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "rgba(164, 206, 255, 0.45)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Faixa lateral dourada
  ctx.fillStyle = biome.accent;
  ctx.fillRect(14, 12, 4, 62);

  // Linha superior: Número da fase + Nome
  ctx.fillStyle = "#f5d076";
  ctx.font = `800 11px ${FONT}`;
  ctx.fillText(`FASE ${String(game.levelIndex + 1).padStart(2, "0")}/${levels.length}`, 28, 30);

  ctx.fillStyle = "#ffffff";
  ctx.font = `700 15px ${FONT}`;
  ctx.fillText(level.name.toUpperCase(), 102, 30);

  // Linha inferior: Corações, Chave/Estrela, Checkpoint + indicador de Pulo Duplo
  drawHeartShape(35, 52, 6.2, "#f43f5e");
  ctx.fillStyle = "#f8fafc";
  ctx.font = `700 12px ${FONT}`;
  ctx.fillText(`${game.collectedHearts.size}/${TOTAL_HEARTS}`, 47, 57);

  const keyLabel = level.key.isStar ? "ESTRELA" : "CHAVE";
  ctx.fillStyle = game.collectedKey ? "#4ade80" : "#f5d076";
  ctx.font = `700 11px ${FONT}`;
  ctx.fillText(game.collectedKey ? `${keyLabel} OK` : keyLabel, 106, 57);

  ctx.fillStyle = game.activeCheckpoint ? "#93c5fd" : "rgba(148, 163, 184, 0.72)";
  ctx.fillText(game.activeCheckpoint ? "CP OK" : "SEM CP", 184, 57);

  if (game.doubleJumpUnlocked) {
    const ready = game.player.airJumpsLeft > 0;
    ctx.fillStyle = ready ? "#38bdf8" : "rgba(148, 163, 184, 0.55)";
    ctx.fillText(ready ? "2x PULO ATIVO" : "2x PULO", 248, 57);
  }
  ctx.restore();
}

function drawCenteredBanner(text) {
  ctx.save();
  ctx.font = `600 12px ${FONT}`;
  const textW = Math.ceil(ctx.measureText(text).width);
  const bannerWidth = Math.min(WIDTH - 120, Math.max(320, textW + 38));
  const bannerX = Math.round((WIDTH - bannerWidth) / 2);
  const bannerY = HEIGHT - 50;
  ctx.fillStyle = "rgba(4, 14, 36, 0.9)";
  ctx.fillRect(bannerX, bannerY, bannerWidth, 34);
  ctx.strokeStyle = "rgba(164, 206, 255, 0.45)";
  ctx.lineWidth = 1.2;
  ctx.strokeRect(bannerX, bannerY, bannerWidth, 34);
  ctx.fillStyle = "#f5d076";
  ctx.fillRect(bannerX, bannerY, 3, 34);
  ctx.fillStyle = "#f8fafc";
  ctx.textAlign = "center";
  ctx.fillText(text, WIDTH / 2, bannerY + 21);
  ctx.restore();
}

function drawTransitionOverlay() {
  const fade = game.transitionTimer < TRANSITION_HALF_DURATION
    ? game.transitionTimer / TRANSITION_HALF_DURATION
    : 1 - (game.transitionTimer - TRANSITION_HALF_DURATION) / TRANSITION_HALF_DURATION;
  const opacity = Math.max(0, Math.min(1, fade));

  ctx.fillStyle = `rgba(2, 6, 17, ${0.28 + opacity * 0.7})`;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  ctx.save();
  ctx.textAlign = "center";
  ctx.fillStyle = "#f5d076";
  ctx.font = `700 12px ${FONT}`;
  ctx.fillText(game.transitionBiome, WIDTH / 2, HEIGHT / 2 - 28);

  ctx.fillStyle = "#ffffff";
  ctx.font = `800 30px ${FONT}`;
  ctx.fillText(game.transitionText, WIDTH / 2, HEIGHT / 2 + 6);

  ctx.fillStyle = "rgba(147, 197, 253, 0.45)";
  ctx.fillRect(WIDTH / 2 - 120, HEIGHT / 2 + 22, 240, 1);
  ctx.restore();
}

function drawCutsceneOverlay() {
  const barHeight = 56;
  ctx.fillStyle = "rgba(2, 6, 17, 0.92)";
  ctx.fillRect(0, 0, WIDTH, barHeight);
  ctx.fillRect(0, HEIGHT - barHeight, WIDTH, barHeight);

  ctx.save();
  ctx.fillStyle = "#f8fafc";
  ctx.textAlign = "center";
  ctx.font = `600 16px ${FONT}`;

  if (game.cutsceneTimer < 72) {
    ctx.fillText("A Estrela de Natal acendeu a árvore e abriu o globo de neve...", WIDTH / 2, HEIGHT - 22);
  } else if (game.cutsceneTimer < 142) {
    ctx.fillText("Sob a aurora e a neve de inverno, os dois finalmente se reencontram.", WIDTH / 2, HEIGHT - 22);
  } else {
    ctx.fillText("Feliz Natal, Duda. Uma cartinha especial está pronta para você.", WIDTH / 2, HEIGHT - 22);
  }
  ctx.restore();
}

function drawVictory() {
  drawStainedGlassRosette(WIDTH / 2, 244, 190, 0.34);

  ctx.save();
  ctx.fillStyle = "rgba(4, 12, 32, 0.82)";
  ctx.fillRect(110, 34, 740, 424);
  ctx.strokeStyle = "rgba(164, 206, 255, 0.48)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(110, 34, 740, 424);
  ctx.fillStyle = "#f5d076";
  ctx.fillRect(110, 34, 740, 3);

  ctx.textAlign = "center";
  ctx.fillStyle = "#f5d076";
  ctx.font = `700 12px ${FONT}`;
  ctx.fillText("RESGATE DE NATAL CONCLUÍDO", WIDTH / 2, 72);

  ctx.fillStyle = "#ffffff";
  ctx.font = `800 38px ${FONT}`;
  ctx.fillText("FELIZ NATAL, DUDA", WIDTH / 2, 118);

  ctx.fillStyle = "rgba(224, 242, 254, 0.85)";
  ctx.font = `500 15px ${FONT}`;
  ctx.fillText("Você venceu as 10 fases, acendeu a Árvore de Natal e libertou o garoto emo.", WIDTH / 2, 148);

  drawChristmasTree(WIDTH / 2, 336, 0.88, true);
  drawPlayer({ x: WIDTH / 2 - 98, y: 284, width: 28, height: 52, facing: 1, grounded: true, vx: 0 }, 1.24);
  drawBoy(WIDTH / 2 + 54, 336, true, 1.18);
  const pulseHeart = 1 + Math.sin(game.tick * 0.1) * 0.12;
  drawHeartShape(WIDTH / 2 - 84, 236 + Math.sin(game.tick * 0.08) * 3, 9 * pulseHeart, "#f43f5e");
  drawHeartShape(WIDTH / 2 + 78, 230 + Math.cos(game.tick * 0.08) * 3, 9 * pulseHeart, "#fb7185");

  ctx.fillStyle = "#f5d076";
  ctx.font = `700 15px ${FONT}`;
  ctx.fillText(getRunTitle().toUpperCase(), WIDTH / 2, 376);

  ctx.fillStyle = "#e0f2fe";
  ctx.font = `600 14px ${FONT}`;
  ctx.fillText(
    `CORAÇÕES: ${game.collectedHearts.size}/${TOTAL_HEARTS}   •   TEMPO: ${formatDuration(game.runElapsedSec)}   •   QUEDAS: ${game.deaths}`,
    WIDTH / 2,
    406
  );

  ctx.fillStyle = "rgba(147, 197, 253, 0.78)";
  ctx.font = `500 12px ${FONT}`;
  ctx.fillText("Abra a cartinha abaixo para ler sua mensagem de Natal", WIDTH / 2, 434);
  ctx.restore();
}

function drawChromaticGlow(x, y, radius, color, strength) {
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const coreGlow = ctx.createRadialGradient(x, y, 2, x, y, radius * 0.82);
  coreGlow.addColorStop(0, hexToRgba(color, strength));
  coreGlow.addColorStop(0.55, hexToRgba(color, strength * 0.35));
  coreGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = coreGlow;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.restore();
}

function drawPostProcessing(level) {
  const biome = getBiome(level);
  ctx.save();
  const vignette = ctx.createRadialGradient(WIDTH / 2, HEIGHT / 2, WIDTH * 0.24, WIDTH / 2, HEIGHT / 2, WIDTH * 0.76);
  vignette.addColorStop(0, "rgba(0, 0, 0, 0)");
  vignette.addColorStop(1, "rgba(2, 6, 17, 0.34)");
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  ctx.globalCompositeOperation = "screen";
  const topGlow = ctx.createRadialGradient(WIDTH * 0.75, 96, 20, WIDTH * 0.75, 96, 290);
  topGlow.addColorStop(0, hexToRgba(biome.glow, 0.14));
  topGlow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = topGlow;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.restore();
}

function getSceneZoom() {
  if (game.state === "transition") {
    const progress = game.transitionTimer / (TRANSITION_HALF_DURATION * 2);
    return 1 + Math.sin(progress * Math.PI) * 0.08;
  }
  if (game.state === "cutscene") {
    return 1.03 + Math.min(0.05, (game.cutsceneTimer / CUTSCENE_DURATION) * 0.05);
  }
  return 1;
}

function draw() {
  const level = getLevel();
  const shakeX = game.screenShake > 0.1 ? (Math.random() - 0.5) * game.screenShake : 0;
  const shakeY = game.screenShake > 0.1 ? (Math.random() - 0.5) * game.screenShake : 0;
  const zoom = getSceneZoom();

  ctx.save();
  ctx.translate(shakeX, shakeY);
  ctx.translate(WIDTH / 2, HEIGHT / 2);
  ctx.scale(zoom, zoom);
  ctx.translate(-WIDTH / 2, -HEIGHT / 2);
  drawBackground(level);

  if (game.state === "menu") {
    drawMenuScene();
  } else if (game.state === "playing") {
    drawLevel(level);
    drawHud(level);
  } else if (game.state === "transition") {
    drawLevel(level);
    drawTransitionOverlay();
  } else if (game.state === "cutscene") {
    drawLevel(level);
    drawCutsceneOverlay();
  } else if (game.state === "paused") {
    drawLevel(level);
    drawHud(level);
  } else if (game.state === "victory") {
    drawVictory();
  }

  ctx.restore();
  drawPostProcessing(level);
}

// ============================================================================
// LOOP & INPUT (TECLADO + MENU KH + TOUCH RESPONSIVO)
// ============================================================================
function gameLoop() {
  const now = performance.now();
  if (lastFrameTime === null) lastFrameTime = now;

  const elapsed = Math.min(now - lastFrameTime, MAX_FRAME_MS);
  lastFrameTime = now;
  frameAccumulator += elapsed;

  let steps = 0;
  while (frameAccumulator >= FRAME_UNIT && steps < MAX_UPDATE_STEPS) {
    game.frameDelta = 1;
    update();
    frameAccumulator -= FRAME_UNIT;
    steps += 1;
  }
  if (steps === MAX_UPDATE_STEPS) frameAccumulator = 0;

  draw();
  requestAnimationFrame(gameLoop);
}

function triggerJumpInput(pressed) {
  if (pressed && !keys.jumpHeld) {
    game.player.jumpBufferTimer = JUMP_BUFFER_FRAMES;
    keys.jumpJustPressed = true;
  }
  keys.jump = pressed;
  keys.jumpHeld = pressed;
}

function handleKeyChange(event, pressed) {
  if (pressed) ensureAudioReady();
  const key = event.key.toLowerCase();

  if (game.letterOpen) {
    if (pressed && (key === "escape" || key === "enter")) closeChristmasLetter();
    return;
  }

  // Navegação estilo Kingdom Hearts no Menu Principal
  if (game.state === "menu") {
    if (!pressed) return;
    if (game.activeSubpanel) {
      if (key === "escape" || key === "backspace") {
        closeSubpanels();
        playSound("menu-cancel");
      }
      return;
    }
    if (key === "arrowup" || key === "w") {
      setMenuCursor(game.menuCursorIndex - 1);
      playSound("menu-move");
      return;
    }
    if (key === "arrowdown" || key === "s") {
      setMenuCursor(game.menuCursorIndex + 1);
      playSound("menu-move");
      return;
    }
    if (key === "enter" || key === " ") {
      const items = getMenuItems();
      const active = items[game.menuCursorIndex];
      if (active) executeMenuAction(active.dataset.action);
      return;
    }
    return;
  }

  if ((key === "p" || key === "escape") && pressed) {
    togglePause();
    return;
  }

  if (key === "r" && pressed && game.state === "playing") {
    restartLevel();
    return;
  }

  if (key === "arrowleft" || key === "a") keys.left = pressed;
  if (key === "arrowright" || key === "d") keys.right = pressed;
  if (key === "arrowup" || key === "w" || key === " ") triggerJumpInput(pressed);

  if (pressed && key === "enter") {
    if (game.state === "victory") openChristmasLetter();
    else if (game.state === "paused") togglePause();
  }
}

function bindTouchControls() {
  const buttons = document.querySelectorAll("[data-control]");
  for (const button of buttons) {
    const control = button.dataset.control;
    const setPressed = (pressed) => {
      button.classList.toggle("is-pressed", pressed);
      if (control === "left") keys.left = pressed;
      if (control === "right") keys.right = pressed;
      if (control === "jump") triggerJumpInput(pressed);
    };

    button.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      ensureAudioReady();
      if (button.setPointerCapture) {
        try {
          button.setPointerCapture(event.pointerId);
        } catch {
          // ignore
        }
      }
      setPressed(true);
    });
    button.addEventListener("pointerup", () => setPressed(false));
    button.addEventListener("pointercancel", () => setPressed(false));
    button.addEventListener("lostpointercapture", () => setPressed(false));
  }
}

function bindMenuEvents() {
  const items = getMenuItems();
  items.forEach((btn, idx) => {
    btn.addEventListener("mouseenter", () => {
      if (game.menuCursorIndex !== idx) {
        setMenuCursor(idx);
        playSound("menu-move");
      }
    });
    btn.addEventListener("click", () => {
      setMenuCursor(idx);
      executeMenuAction(btn.dataset.action);
    });
  });

  document.querySelectorAll("[data-close-subpanel]").forEach((btn) => {
    btn.addEventListener("click", () => {
      closeSubpanels();
      playSound("menu-cancel");
    });
  });

  topMenuBtn?.addEventListener("click", returnToMainMenu);
  topRestartBtn?.addEventListener("click", restartLevel);
  topPauseBtn?.addEventListener("click", togglePause);
  topMuteBtn?.addEventListener("click", () => {
    ensureAudioReady();
    game.muted = !game.muted;
    applyMuteState();
  });
  topFsBtn?.addEventListener("click", toggleFullscreen);
  mobileFsBtn?.addEventListener("click", toggleFullscreen);

  pauseResumeBtn?.addEventListener("click", togglePause);
  pauseRestartBtn?.addEventListener("click", restartLevel);
  pauseFsBtn?.addEventListener("click", toggleFullscreen);
  pauseMainMenuBtn?.addEventListener("click", returnToMainMenu);

  canvasLetterCta?.addEventListener("click", openChristmasLetter);
  victoryMenuBtn?.addEventListener("click", returnToMainMenu);
  letterCloseX?.addEventListener("click", closeChristmasLetter);
  letterCloseBtn?.addEventListener("click", closeChristmasLetter);
  letterReplayBtn?.addEventListener("click", () => startGame(0));
  letterModal?.addEventListener("click", (ev) => {
    if (ev.target && ev.target.hasAttribute("data-close-letter")) closeChristmasLetter();
  });
}

document.addEventListener("fullscreenchange", () => {
  ensureAudioReady();
  updateUiState();
});

document.addEventListener("visibilitychange", () => {
  if (!document.hidden) ensureAudioReady();
});

window.addEventListener("keydown", (event) => {
  if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " ", "Escape"].includes(event.key)) {
    event.preventDefault();
  }
  handleKeyChange(event, true);
});

window.addEventListener("keyup", (event) => {
  handleKeyChange(event, false);
});

// Exposição para verificação automatizada
window.__EMO_RESCUE__ = {
  game,
  levels,
  BIOMES,
  startGame,
  openSubpanel,
  closeSubpanels,
  openChristmasLetter,
  closeChristmasLetter,
};

bindMenuEvents();
bindTouchControls();
setMenuCursor(0);
updateUiState();
draw();
gameLoop();
