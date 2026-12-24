// ============================================================================
// 💌 CARTINHA DE NATAL (PERSONALIZE AQUI COMO QUISER!)
// ============================================================================
const CHRISTMAS_LETTER = {
  tag: "Feliz Natal • 2026",
  title: "Para Duda 🎄❤️",
  paragraphs: [
    "Como sempre, meu amô fez o possível e o impossível pra me salvar. Você sempre me dá muita força, um apoio descomunal e faz dos meus dias os melhores que alguém poderia viver.",
    "Já não enxergo mais minha vida sem você, e sou muito muito muito muito feliz por termos cruzado nossos caminhos nessa vida.",
    "Esse joguinho nasceu como um presente especial pra você faz um tempinho, e como eu tô pobrinho xoxo capenga, eu quis atualizar ele com uma fasezinha bônus de Natal pra te lembrar o quanto eu amo ter você ao meu lado, em cada fase da minha vida.",
    "Obrigado por ser minha melhor companhia, meu abrigo e o meu melhor presente. Feliz 2º Natal que passamos juntos!!!! (EBA!!!)",
    "Te amo muito, minha gatinha! ❤️",
  ],
  signature: "Com todo amor, Felipe 🎅❤️",
};

// ============================================================================
// DOM & CONSTANTES
// ============================================================================
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const muteToggleButton = document.getElementById("mute-toggle");
const startButton = document.getElementById("start-button");
const pauseButton = document.getElementById("pause-button");
const phaseSelect = document.getElementById("phase-select");
const fullscreenButton = document.getElementById("fullscreen-button");
const letterButton = document.getElementById("letter-button");
const canvasLetterCta = document.getElementById("canvas-letter-cta");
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
const GRAVITY = 0.48;
const MOVE_SPEED = 4.65;
const JUMP_SPEED = -11.35;
const VARIABLE_JUMP_CUT = 0.56;
const TURN_BOOST = 1.12;
const GROUND_STOP_FRICTION = 0.56;
const AIR_STOP_FRICTION = 0.8;
const COYOTE_FRAMES = 8;
const JUMP_BUFFER_FRAMES = 8;
const RESPAWN_LOCK_FRAMES = 20;
const RESPAWN_DROP_HEIGHT = 18;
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
};

const levelMessages = [
  "Fase 1: atravesse os telhados nevados, colete corações e pegue a chave!",
  "Fase 2: suba pelo beco de espinhos sob a neve brilhante até o portal!",
  "Fase 3: passe pela cela das estrelas e abra o portal para a Noite de Natal!",
  "Fase Bônus 🎄: use os presentes pula-pula, pegue a Estrela de Natal e liberte o garoto!",
];

// ============================================================================
// FASES (3 CLÁSSICAS ATUALIZADAS + FASE 4 BÔNUS DE NATAL)
// ============================================================================
const levels = [
  {
    name: "Telhados da Noite",
    skyGlow: "#ff5c8a",
    start: { x: 60, y: 386 },
    checkpoint: {
      x: 500,
      y: 206,
      width: 24,
      height: 54,
      spawn: { x: 528, y: 206 },
      label: "Checkpoint no telhado alto! ❄️",
    },
    key: { x: 752, y: 164, color: "#ffd166" },
    goal: { x: 874, y: 318, width: 46, height: 62, type: "portal" },
    hearts: [
      { id: "l1-h1", x: 175, y: 312 },
      { id: "l1-h2", x: 360, y: 266 },
      { id: "l1-h3", x: 700, y: 174 },
    ],
    trampolines: [],
    platforms: [
      { x: 0, y: 440, width: 240, height: 100 },
      { x: 120, y: 352, width: 130, height: 18 },
      { x: 300, y: 306, width: 136, height: 18 },
      { x: 492, y: 260, width: 126, height: 18 },
      { x: 674, y: 214, width: 138, height: 18 },
      { x: 830, y: 380, width: 130, height: 160 },
    ],
    hazards: [],
    decor: [
      { x: 80, y: 440, w: 70, h: 74 },
      { x: 260, y: 440, w: 90, h: 112 },
      { x: 640, y: 440, w: 72, h: 94 },
    ],
  },
  {
    name: "Beco dos Espinhos",
    skyGlow: "#87f0ff",
    start: { x: 56, y: 376 },
    checkpoint: {
      x: 520,
      y: 238,
      width: 24,
      height: 54,
      spawn: { x: 518, y: 238 },
      label: "Checkpoint no beco alto! ❄️",
    },
    key: { x: 706, y: 196, color: "#87f0ff" },
    goal: { x: 874, y: 224, width: 46, height: 62, type: "portal" },
    hearts: [
      { id: "l2-h1", x: 218, y: 338 },
      { id: "l2-h2", x: 374, y: 296 },
      { id: "l2-h3", x: 766, y: 312 },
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
    decor: [
      { x: 98, y: 440, w: 60, h: 88 },
      { x: 274, y: 440, w: 64, h: 120 },
      { x: 542, y: 440, w: 72, h: 164 },
      { x: 840, y: 440, w: 54, h: 134 },
    ],
  },
  {
    name: "Cela das Estrelas",
    skyGlow: "#ff9b54",
    start: { x: 48, y: 384 },
    checkpoint: {
      x: 384,
      y: 180,
      width: 24,
      height: 54,
      spawn: { x: 386, y: 180 },
      label: "Checkpoint seguro no topo! ❄️",
    },
    key: { x: 454, y: 184, color: "#ff5c8a" },
    goal: { x: 868, y: 198, width: 46, height: 62, type: "portal" },
    hearts: [
      { id: "l3-h1", x: 242, y: 244 },
      { id: "l3-h2", x: 582, y: 226 },
      { id: "l3-h3", x: 730, y: 176 },
    ],
    trampolines: [],
    platforms: [
      { x: 0, y: 438, width: 148, height: 102 },
      { x: 166, y: 388, width: 92, height: 18 },
      { x: 298, y: 340, width: 96, height: 18 },
      { x: 206, y: 284, width: 92, height: 18 },
      { x: 368, y: 234, width: 122, height: 18 },
      { x: 528, y: 288, width: 126, height: 18 },
      { x: 686, y: 238, width: 102, height: 18 },
      { x: 816, y: 260, width: 144, height: 280 },
    ],
    hazards: [
      { x: 164, y: 438, width: 110, height: 18 },
      { x: 312, y: 438, width: 116, height: 18 },
      { x: 470, y: 438, width: 122, height: 18 },
      { x: 636, y: 438, width: 136, height: 18 },
      { x: 572, y: 270, width: 36, height: 18 },
      { x: 720, y: 220, width: 36, height: 18 },
    ],
    decor: [
      { x: 92, y: 440, w: 70, h: 104 },
      { x: 354, y: 440, w: 88, h: 150 },
      { x: 610, y: 440, w: 62, h: 128 },
      { x: 760, y: 440, w: 64, h: 172 },
    ],
  },
  {
    name: "Noite de Natal 🎄",
    skyGlow: "#ffd166",
    isBonusChristmas: true,
    start: { x: 42, y: 386 },
    checkpoint: {
      x: 306,
      y: 176,
      width: 24,
      height: 54,
      spawn: { x: 334, y: 176 },
      label: "Checkpoint das Luzes de Natal! 🎄",
    },
    key: { x: 564, y: 92, color: "#ffd166", isStar: true },
    goal: { x: 794, y: 118, width: 84, height: 142, type: "rescue" },
    treePos: { x: 896, y: 260 },
    hearts: [
      { id: "l4-h1", x: 252, y: 290 },
      { id: "l4-h2", x: 516, y: 192 },
      { id: "l4-h3", x: 686, y: 244 },
    ],
    trampolines: [
      { x: 242, y: 384, width: 36, height: 26, bounce: -15.2, squish: 0, ribbon: "#ffd166", box: "#ff4d6d" },
      { x: 676, y: 334, width: 36, height: 26, bounce: -15.4, squish: 0, ribbon: "#ff5c8a", box: "#22c55e" },
    ],
    platforms: [
      { x: 0, y: 440, width: 165, height: 100 },
      { x: 198, y: 410, width: 118, height: 18 },
      { x: 290, y: 230, width: 132, height: 18 },
      {
        x: 516,
        baseX: 516,
        y: 240,
        baseY: 240,
        width: 112,
        height: 18,
        dx: 0,
        moving: { axis: "x", range: 54, speed: 0.024, phase: 0 },
      },
      { x: 520, y: 140, width: 116, height: 18 },
      { x: 644, y: 360, width: 100, height: 18 },
      { x: 742, y: 260, width: 218, height: 280 },
    ],
    hazards: [
      { x: 344, y: 440, width: 126, height: 18 },
      { x: 500, y: 440, width: 126, height: 18 },
    ],
    decor: [
      { x: 86, y: 440, w: 68, h: 98 },
      { x: 392, y: 440, w: 80, h: 146 },
      { x: 626, y: 440, w: 66, h: 118 },
    ],
  },
];

const TOTAL_HEARTS = levels.reduce((sum, lvl) => sum + (lvl.hearts ? lvl.hearts.length : 0), 0);

const game = {
  state: "menu",
  levelIndex: 0,
  deaths: 0,
  collectedHearts: new Set(),
  floatingTexts: [],
  flashes: [],
  particles: [],
  snowflakes: [],
  messageTimer: 0,
  message: "",
  player: createPlayer(getSpawnPoint(levels[0].start)),
  collectedKey: false,
  respawnTimer: 0,
  endingUnlocked: false,
  cageOpenProgress: 0,
  muted: false,
  tick: 0,
  runStartTime: 0,
  runElapsedSec: 0,
  activeCheckpoint: null,
  pauseLabel: "",
  screenShake: 0,
  selectedMenuLevel: 0,
  frameDelta: 1,
  transitionTimer: 0,
  transitionTargetLevel: 0,
  transitionText: "",
  cutsceneTimer: 0,
  cutsceneStage: 0,
  cutsceneTargetX: 0,
  letterOpen: false,
  letterUnlocked: false,
};

function getSpawnPoint(start) {
  return {
    x: start.x,
    y: start.y - RESPAWN_DROP_HEIGHT,
  };
}

function createPlayer(start) {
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
    squashTimer: 0,
    facing: 1,
    standingPlatform: null,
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

function clearLevelProgress() {
  game.collectedKey = false;
  game.endingUnlocked = false;
  game.cageOpenProgress = 0;
  game.activeCheckpoint = null;
}

function spawnPlayer() {
  const level = getLevel();
  const spawnBase = game.activeCheckpoint ? game.activeCheckpoint.spawn : level.start;
  const spawn = getSpawnPoint(spawnBase);
  game.player = createPlayer(spawn);
  game.player.vy = 0.8;
  game.respawnTimer = RESPAWN_LOCK_FRAMES;
}

function enterLevel() {
  clearLevelProgress();
  spawnPlayer();
  game.message = levelMessages[game.levelIndex];
  game.messageTimer = 210;
}

function startGame() {
  ensureAudioReady();
  closeChristmasLetter();
  game.state = "playing";
  game.levelIndex = game.selectedMenuLevel;
  game.deaths = 0;
  game.collectedHearts = new Set();
  game.floatingTexts = [];
  game.flashes = [];
  game.particles = [];
  game.screenShake = 0;
  game.runStartTime = performance.now();
  game.runElapsedSec = 0;
  game.letterUnlocked = false;
  enterLevel();
  playSound("start");
  updateUiState();
}

function restartLevel() {
  if (game.state === "menu") {
    startGame();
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
    game.pauseLabel = "Pausado";
    updateUiState();
    return;
  }

  if (game.state === "paused") {
    game.state = "playing";
    game.pauseLabel = "";
    updateUiState();
  }
}

function startLevelTransition(nextLevelIndex) {
  game.state = "transition";
  game.transitionTimer = 0;
  game.transitionTargetLevel = nextLevelIndex;
  game.transitionText = `Fase ${nextLevelIndex + 1}: ${levels[nextLevelIndex].name}`;
  game.pauseLabel = "";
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

function addFloatingText(x, y, text, color = "#ff5c8a") {
  game.floatingTexts.push({ x, y, text, color, life: 48, maxLife: 48 });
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
      radius: shape === "heart" ? 4.2 + Math.random() * 2.5 : 2 + Math.random() * 3,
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
    return "Lenda Natalina Perfeita 👑🎄";
  }
  if (hearts >= TOTAL_HEARTS) {
    return "Coração Completo do Natal 💖✨";
  }
  if (hearts >= Math.ceil(TOTAL_HEARTS / 2)) {
    return "Heroína Oficial do Natal 🎅❤️";
  }
  return "Salvadora da Noite Estrelada ✨";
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
  if (!letterModal) {
    return;
  }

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
    { text: `❤️ ${game.collectedHearts.size}/${TOTAL_HEARTS} corações`, gold: true },
    { text: `⏱️ ${formatDuration(game.runElapsedSec)}`, gold: false },
    { text: `✨ ${getRunTitle()}`, gold: true },
  ];
  for (const pill of pills) {
    const span = document.createElement("span");
    span.className = pill.gold ? "letter-stat-pill gold" : "letter-stat-pill";
    span.textContent = pill.text;
    letterStatsEl.appendChild(span);
  }
}

function openChristmasLetter() {
  if (!letterModal) {
    return;
  }
  ensureAudioReady();
  populateChristmasLetter();
  letterModal.hidden = false;
  game.letterOpen = true;
  playSound("letter");
  updateUiState();
}

function closeChristmasLetter() {
  if (!letterModal) {
    return;
  }
  letterModal.hidden = true;
  game.letterOpen = false;
  updateUiState();
}

// ============================================================================
// ÁUDIO PROCEDURAL (CAIXINHA DE MÚSICA NATALINA + SYNTH EMO)
// ============================================================================
function ensureAudioReady() {
  if (!AudioContextClass) {
    return;
  }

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
  if (!audioContext) {
    return null;
  }

  const length = Math.max(1, Math.floor(audioContext.sampleRate * 0.16));
  const buffer = audioContext.createBuffer(1, length, audioContext.sampleRate);
  const data = buffer.getChannelData(0);

  for (let index = 0; index < length; index += 1) {
    data[index] = (Math.random() * 2 - 1) * 0.3;
  }

  return buffer;
}

function playTone({
  type = "sine",
  frequency = 440,
  frequencyEnd = frequency,
  duration = 0.18,
  gain = 0.06,
  delay = 0,
  bus = "sfx",
}) {
  if (!audioContext) {
    return;
  }

  const now = audioContext.currentTime + delay;
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, now);
  oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, frequencyEnd), now + duration);

  gainNode.gain.setValueAtTime(0.0001, now);
  gainNode.gain.exponentialRampToValueAtTime(gain, now + 0.018);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  oscillator.connect(gainNode);
  gainNode.connect(bus === "music" ? audioMusicGain : audioSfxGain);
  oscillator.start(now);
  oscillator.stop(now + duration + 0.03);
}

function playNoise({ duration = 0.1, gain = 0.03, delay = 0, bus = "sfx" }) {
  if (!audioContext) {
    return;
  }

  const buffer = createNoiseBuffer();
  if (!buffer) {
    return;
  }

  const now = audioContext.currentTime + delay;
  const source = audioContext.createBufferSource();
  const filter = audioContext.createBiquadFilter();
  const gainNode = audioContext.createGain();

  source.buffer = buffer;
  filter.type = "highpass";
  filter.frequency.setValueAtTime(500, now);

  gainNode.gain.setValueAtTime(0.0001, now);
  gainNode.gain.exponentialRampToValueAtTime(gain, now + 0.01);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  source.connect(filter);
  filter.connect(gainNode);
  gainNode.connect(bus === "music" ? audioMusicGain : audioSfxGain);
  source.start(now);
  source.stop(now + duration + 0.02);
}

// Frequências musicais para melodia natalina fofa (Caixinha de Música)
const N = {
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0,
  C3: 130.81, F3: 174.61, G3: 196.0, A3: 220.0, D3: 146.83, E3: 164.81,
};

// Melodia estilo "Jingle Bells" suave para a Fase 4, Cutscene e Vitória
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

// Arpejos invernais de 16 passos para Fases 1-3
const EMO_WINTER_THEMES = [
  [
    { bell: N.C5, bass: N.C3 }, { bell: N.G4, bass: null }, { bell: N.E5, bass: null }, { bell: N.G4, bass: null },
    { bell: N.D5, bass: N.A3 }, { bell: N.A4, bass: null }, { bell: N.E5, bass: null }, { bell: N.C5, bass: null },
    { bell: N.C5, bass: N.F3 }, { bell: N.A4, bass: null }, { bell: N.F5, bass: null }, { bell: N.C5, bass: null },
    { bell: N.B4, bass: N.G3 }, { bell: N.G4, bass: null }, { bell: N.D5, bass: null }, { bell: N.B4, bass: null },
  ],
  [
    { bell: N.E5, bass: N.E3 }, { bell: N.B4, bass: null }, { bell: N.G5, bass: null }, { bell: N.E5, bass: null },
    { bell: N.D5, bass: N.D3 }, { bell: N.A4, bass: null }, { bell: N.F5, bass: null }, { bell: N.D5, bass: null },
    { bell: N.C5, bass: N.C3 }, { bell: N.G4, bass: null }, { bell: N.E5, bass: null }, { bell: N.C5, bass: null },
    { bell: N.B4, bass: N.G3 }, { bell: N.D5, bass: null }, { bell: N.G5, bass: null }, { bell: N.D5, bass: null },
  ],
  [
    { bell: N.A4, bass: N.A3 }, { bell: N.E5, bass: null }, { bell: N.C5, bass: null }, { bell: N.E5, bass: null },
    { bell: N.F5, bass: N.F3 }, { bell: N.C5, bass: null }, { bell: N.A4, bass: null }, { bell: N.C5, bass: null },
    { bell: N.G5, bass: N.C3 }, { bell: N.E5, bass: null }, { bell: N.C5, bass: null }, { bell: N.E5, bass: null },
    { bell: N.D5, bass: N.G3 }, { bell: N.B4, bass: null }, { bell: N.G4, bass: null }, { bell: N.B4, bass: null },
  ],
];

function playMusicLayer(step) {
  if (game.state === "paused" || document.hidden) {
    return;
  }

  const levelIdx = getRenderLevelIndex();
  const isChristmasTrack =
    levelIdx === 3 || game.state === "victory" || game.state === "cutscene" || game.state === "menu";

  const sequence = isChristmasTrack ? CHRISTMAS_MELODY : EMO_WINTER_THEMES[levelIdx % EMO_WINTER_THEMES.length];
  const note = sequence[step % sequence.length];

  if (note.bass) {
    playTone({
      type: "triangle",
      frequency: note.bass,
      frequencyEnd: note.bass * 0.995,
      duration: 0.62,
      gain: 0.032,
      bus: "music",
    });
  }

  if (note.bell) {
    // Timbre fofo de caixinha de música (fundamental + harmônico suave)
    playTone({
      type: "sine",
      frequency: note.bell,
      frequencyEnd: note.bell,
      duration: 0.38,
      gain: isChristmasTrack ? 0.028 : 0.022,
      bus: "music",
    });
    playTone({
      type: "triangle",
      frequency: note.bell * 2,
      frequencyEnd: note.bell * 2,
      duration: 0.16,
      gain: 0.008,
      delay: 0.01,
      bus: "music",
    });
  }

  if (step % 4 === 0) {
    playNoise({
      duration: 0.06,
      gain: 0.003,
      delay: 0.02,
      bus: "music",
    });
  }
}

function scheduleMusicStep() {
  if (!audioContext || !musicLoopStarted) {
    return;
  }

  musicLoopTimer = null;
  if (audioContext.state !== "running") {
    return;
  }

  playMusicLayer(musicStepIndex);
  musicStepIndex = (musicStepIndex + 1) % 32;
  musicLoopTimer = window.setTimeout(scheduleMusicStep, MUSIC_STEP_DURATION * 1000);
}

function startMusicLoop() {
  if (musicLoopStarted) {
    return;
  }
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
  if (!audioContext) {
    return;
  }

  if (name === "start") {
    playTone({ type: "triangle", frequency: 330, frequencyEnd: 440, duration: 0.14, gain: 0.05 });
    playTone({ type: "sine", frequency: 523, frequencyEnd: 659, duration: 0.18, gain: 0.045, delay: 0.08 });
    return;
  }

  if (name === "jump") {
    playTone({ type: "triangle", frequency: 290, frequencyEnd: 450, duration: 0.13, gain: 0.042 });
    return;
  }

  if (name === "bounce") {
    playTone({ type: "sine", frequency: 260, frequencyEnd: 740, duration: 0.22, gain: 0.06 });
    playTone({ type: "triangle", frequency: 520, frequencyEnd: 980, duration: 0.16, gain: 0.035, delay: 0.05 });
    return;
  }

  if (name === "heart") {
    playTone({ type: "sine", frequency: 659, frequencyEnd: 880, duration: 0.12, gain: 0.05 });
    playTone({ type: "triangle", frequency: 1046, frequencyEnd: 1318, duration: 0.16, gain: 0.035, delay: 0.06 });
    return;
  }

  if (name === "checkpoint") {
    playTone({ type: "triangle", frequency: 523, frequencyEnd: 659, duration: 0.12, gain: 0.042 });
    playTone({ type: "sine", frequency: 784, frequencyEnd: 1046, duration: 0.18, gain: 0.035, delay: 0.06 });
    return;
  }

  if (name === "key") {
    playTone({ type: "sine", frequency: 880, frequencyEnd: 1174, duration: 0.12, gain: 0.05 });
    playTone({ type: "triangle", frequency: 1318, frequencyEnd: 1568, duration: 0.16, gain: 0.038, delay: 0.06 });
    playNoise({ duration: 0.07, gain: 0.012, delay: 0.02 });
    return;
  }

  if (name === "portal") {
    playTone({ type: "sine", frequency: 340, frequencyEnd: 680, duration: 0.22, gain: 0.05 });
    playTone({ type: "triangle", frequency: 220, frequencyEnd: 440, duration: 0.22, gain: 0.032, delay: 0.05 });
    return;
  }

  if (name === "cage-open") {
    playTone({ type: "triangle", frequency: 523, frequencyEnd: 784, duration: 0.16, gain: 0.055 });
    playTone({ type: "sine", frequency: 784, frequencyEnd: 1046, duration: 0.2, gain: 0.05, delay: 0.08 });
    playTone({ type: "sine", frequency: 1046, frequencyEnd: 1568, duration: 0.28, gain: 0.045, delay: 0.16 });
    playNoise({ duration: 0.1, gain: 0.018, delay: 0.04 });
    return;
  }

  if (name === "death") {
    playTone({ type: "sawtooth", frequency: 280, frequencyEnd: 85, duration: 0.24, gain: 0.045 });
    playNoise({ duration: 0.1, gain: 0.014, delay: 0.01 });
    return;
  }

  if (name === "rescue" || name === "letter") {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      playTone({ type: "sine", frequency: freq, frequencyEnd: freq, duration: 0.26, gain: 0.048, delay: idx * 0.09 });
      playTone({ type: "triangle", frequency: freq * 2, frequencyEnd: freq * 2, duration: 0.14, gain: 0.015, delay: idx * 0.09 + 0.01 });
    });
  }
}

function playSound(name) {
  ensureAudioReady();
  if (!audioContext) {
    return;
  }
  if (audioContext.state !== "running") {
    audioContext.resume().then(() => {
      if (audioContext && audioContext.state === "running") {
        playSoundNow(name);
      }
    }).catch(() => {});
    return;
  }
  playSoundNow(name);
}

// ============================================================================
// UI SYNC
// ============================================================================
function updateUiState() {
  if (phaseSelect) {
    phaseSelect.value = String(game.selectedMenuLevel);
    phaseSelect.disabled = game.state === "playing" || game.state === "paused";
  }

  if (fullscreenButton) {
    const isFullscreen = Boolean(document.fullscreenElement);
    fullscreenButton.textContent = isFullscreen ? "Sair da tela cheia" : "Tela cheia";
  }

  if (muteToggleButton) {
    muteToggleButton.textContent = game.muted ? "Som: mudo" : "Som: ligado";
    muteToggleButton.setAttribute("aria-pressed", String(game.muted));
  }

  if (startButton) {
    if (game.state === "menu") {
      startButton.textContent = "Jogar agora 🎄";
    } else if (game.state === "victory") {
      startButton.textContent = "Jogar de novo ✨";
    } else {
      startButton.textContent = "Reiniciar fase";
    }
  }

  if (pauseButton) {
    pauseButton.disabled = !["playing", "paused"].includes(game.state);
    pauseButton.textContent = game.state === "paused" ? "Retomar" : "Pausar";
  }

  const showLetterCta = game.state === "victory" || game.letterUnlocked;
  if (letterButton) {
    letterButton.hidden = !showLetterCta;
  }
  if (canvasLetterCta) {
    canvasLetterCta.hidden = !(game.state === "victory" && !game.letterOpen);
  }
}

// ============================================================================
// NEVE NATALINA & EFEITOS
// ============================================================================
function createSnowflake(x = Math.random() * WIDTH, y = Math.random() * HEIGHT) {
  const palette = ["#ffffff", "#e4f6ff", "#ffe6f0", "#fff5cc"];
  return {
    x,
    y,
    vx: -0.22 - Math.random() * 0.3,
    vy: 0.55 + Math.random() * 0.9,
    size: 1.4 + Math.random() * 2.8,
    sway: Math.random() * Math.PI * 2,
    swaySpeed: 0.02 + Math.random() * 0.025,
    alpha: 0.35 + Math.random() * 0.5,
    color: palette[Math.floor(Math.random() * palette.length)],
    crystal: Math.random() > 0.72,
  };
}

function ensureSnowflakes() {
  if (game.snowflakes.length > 0) {
    return;
  }
  game.snowflakes = Array.from({ length: 56 }, () => createSnowflake());
}

function rectsOverlap(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

function updateMovingPlatforms(level) {
  for (const platform of level.platforms) {
    if (!platform.moving) {
      continue;
    }
    const prevX = platform.x;
    const prevY = platform.y;
    const wave = Math.sin(game.tick * platform.moving.speed + (platform.moving.phase || 0));
    if (platform.moving.axis === "x") {
      platform.x = platform.baseX + wave * platform.moving.range;
    } else {
      platform.y = platform.baseY + wave * platform.moving.range;
    }
    platform.dx = platform.x - prevX;
    platform.dy = platform.y - prevY;
  }
}

function updateEffects() {
  ensureSnowflakes();

  if (game.messageTimer > 0) {
    game.messageTimer = Math.max(0, game.messageTimer - game.frameDelta);
  }

  game.tick += game.frameDelta;
  game.screenShake *= Math.pow(0.84, game.frameDelta);

  const level = getLevel();
  if (level.trampolines) {
    for (const t of level.trampolines) {
      if (t.squish > 0) {
        t.squish = Math.max(0, t.squish - 0.1 * game.frameDelta);
      }
    }
  }

  if (game.endingUnlocked && game.cageOpenProgress < 1) {
    game.cageOpenProgress = Math.min(1, game.cageOpenProgress + 0.06 * game.frameDelta);
  }

  game.flashes = game.flashes.filter((flash) => {
    flash.radius += 1.5 * game.frameDelta;
    flash.life -= game.frameDelta;
    return flash.life > 0;
  });

  game.floatingTexts = game.floatingTexts.filter((ft) => {
    ft.y -= 0.7 * game.frameDelta;
    ft.life -= game.frameDelta;
    return ft.life > 0;
  });

  game.particles = game.particles.filter((particle) => {
    particle.x += particle.vx * game.frameDelta;
    particle.y += particle.vy * game.frameDelta;
    particle.vy += (particle.shape === "heart" ? -0.025 : 0.08) * game.frameDelta;
    particle.vx *= Math.pow(0.985, game.frameDelta);
    particle.radius *= Math.pow(0.988, game.frameDelta);
    particle.life -= game.frameDelta;
    return particle.life > 0 && particle.radius > 0.5;
  });

  for (let i = 0; i < game.snowflakes.length; i += 1) {
    const flake = game.snowflakes[i];
    flake.sway += flake.swaySpeed * game.frameDelta;
    flake.x += (flake.vx + Math.sin(flake.sway) * 0.35) * game.frameDelta;
    flake.y += flake.vy * game.frameDelta;
    if (flake.y > HEIGHT + 14 || flake.x < -20) {
      game.snowflakes[i] = createSnowflake(Math.random() * (WIDTH + 60), -10 - Math.random() * 20);
    }
  }
}

// ============================================================================
// GAMEPLAY & FÍSICA (COYOTE TIME + JUMP BUFFER + PLATAFORMAS MÓVEIS + PRESENTES)
// ============================================================================
function updatePlaying() {
  const player = game.player;
  const level = getLevel();

  updateEffects();
  updateMovingPlatforms(level);
  storePlayerPreviousPosition();

  if (game.respawnTimer > 0) {
    game.respawnTimer = Math.max(0, game.respawnTimer - game.frameDelta);
    player.vx = 0;
    player.vy += GRAVITY * 0.85 * game.frameDelta;
    player.y += player.vy * game.frameDelta;
    player.grounded = false;
    player.standingPlatform = null;
    resolvePlatformCollisions(player, level.platforms, "y");
    return;
  }

  // Se estava em cima de plataforma móvel, acompanha o movimento dela
  if (player.grounded && player.standingPlatform && player.standingPlatform.dx) {
    player.x += player.standingPlatform.dx;
  }

  // Timers de responsividade
  if (player.grounded) {
    player.coyoteTimer = COYOTE_FRAMES;
  } else {
    player.coyoteTimer = Math.max(0, player.coyoteTimer - game.frameDelta);
  }

  if (player.jumpBufferTimer > 0) {
    player.jumpBufferTimer = Math.max(0, player.jumpBufferTimer - game.frameDelta);
  }

  if (player.squashTimer > 0) {
    player.squashTimer = Math.max(0, player.squashTimer - game.frameDelta);
  }

  const turningLeft = keys.left && player.vx > 0.35;
  const turningRight = keys.right && player.vx < -0.35;

  if (keys.left) {
    player.vx = -MOVE_SPEED * (player.grounded && turningLeft ? TURN_BOOST : 1);
    player.facing = -1;
    if (turningLeft) {
      player.prevX = player.x;
    }
  } else if (keys.right) {
    player.vx = MOVE_SPEED * (player.grounded && turningRight ? TURN_BOOST : 1);
    player.facing = 1;
    if (turningRight) {
      player.prevX = player.x;
    }
  } else {
    const stopFriction = player.grounded ? GROUND_STOP_FRICTION : AIR_STOP_FRICTION;
    player.vx *= Math.pow(stopFriction, game.frameDelta);
    if (Math.abs(player.vx) < 0.15) {
      player.vx = 0;
    }
  }

  // Executa pulo com Coyote Time + Jump Buffer
  const wantsJump = player.jumpBufferTimer > 0 || (keys.jump && player.grounded);
  if (wantsJump && player.coyoteTimer > 0) {
    player.vy = JUMP_SPEED;
    player.grounded = false;
    player.standingPlatform = null;
    player.coyoteTimer = 0;
    player.jumpBufferTimer = 0;
    addParticles(player.x + player.width / 2, player.y + player.height, "#e4f6ff", 5, 1.3);
    playSound("jump");
  }

  // Pulo variável (soltar botão cedo suaviza a subida)
  if (!keys.jump && player.vy < -4.2) {
    player.vy *= Math.pow(VARIABLE_JUMP_CUT, 0.25 * game.frameDelta);
  }

  player.vy += GRAVITY * game.frameDelta;

  player.x += player.vx * game.frameDelta;
  // Mantém dentro das bordas laterais da tela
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

  // Efeito de aterrissagem fofa na neve
  if (player.grounded && !player.wasGrounded) {
    player.squashTimer = 8;
    addParticles(player.x + player.width / 2, player.y + player.height, "#ffffff", 4, 1.1);
  }

  if (player.y > HEIGHT + 80) {
    failLevel();
    return;
  }

  // Presentes trampolim (Fase Bônus de Natal!)
  if (level.trampolines) {
    for (const tramp of level.trampolines) {
      if (rectsOverlap(player, tramp) && player.vy >= -2) {
        player.y = tramp.y - player.height;
        player.vy = tramp.bounce;
        player.grounded = false;
        player.coyoteTimer = 0;
        tramp.squish = 1;
        game.screenShake = 3.5;
        addFlash(tramp.x + tramp.width / 2, tramp.y, "#ffd166", 12, 20);
        addParticles(tramp.x + tramp.width / 2, tramp.y + 4, "#ffd166", 10, 2.8);
        addParticles(tramp.x + tramp.width / 2, tramp.y + 4, "#ff5c8a", 6, 2.2, "heart");
        playSound("bounce");
      }
    }
  }

  // Corações coletáveis
  if (level.hearts) {
    for (const heart of level.hearts) {
      if (game.collectedHearts.has(heart.id)) {
        continue;
      }
      if (rectsOverlap(player, { x: heart.x - 10, y: heart.y - 10, width: 22, height: 22 })) {
        game.collectedHearts.add(heart.id);
        addFlash(heart.x, heart.y, "#ff5c8a", 10, 20);
        addParticles(heart.x, heart.y, "#ff5c8a", 8, 2.2, "heart");
        addFloatingText(heart.x, heart.y - 10, "+❤️", "#ff8fab");
        playSound("heart");
      }
    }
  }

  activateCheckpoint(level, player);

  // Coleta da chave / Estrela de Natal
  if (!game.collectedKey && rectsOverlap(player, { x: level.key.x - 4, y: level.key.y - 4, width: 32, height: 32 })) {
    game.collectedKey = true;
    game.messageTimer = 180;
    addFlash(level.key.x + 12, level.key.y + 12, level.key.color, 18, 28);
    addParticles(level.key.x + 12, level.key.y + 12, level.key.color, 16, 3.0);

    if (game.levelIndex === levels.length - 1) {
      game.endingUnlocked = true;
      game.message = "A Estrela de Natal brilhou! O globo se abriu em luz dourada! ⭐🎄";
      game.screenShake = 9;
      addFlash(level.goal.x + level.goal.width / 2, level.goal.y + 55, "#ffd166", 32, 36);
      addParticles(level.goal.x + level.goal.width / 2, level.goal.y + 60, "#ffd166", 24, 4.0);
      addParticles(level.goal.x + level.goal.width / 2, level.goal.y + 60, "#ff5c8a", 16, 2.8, "heart");
      playSound("cage-open");
    } else {
      game.message = "Chave coletada! O portal mágico se abriu! ✨";
      playSound("key");
    }
  }

  // Espinhos
  for (const hazard of level.hazards) {
    // Hitbox ligeiramente justa (perdoa 3px nas pontas)
    const fairHazard = {
      x: hazard.x + 3,
      y: hazard.y + 4,
      width: Math.max(4, hazard.width - 6),
      height: hazard.height - 4,
    };
    if (rectsOverlap(player, fairHazard)) {
      failLevel();
      return;
    }
  }

  // Objetivo da fase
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

  if (game.cutsceneTimer > 28 && Math.floor(game.cutsceneTimer) % 12 === 0) {
    const goal = getLevel().goal;
    const sparkleX = goal.x + 28 + Math.random() * 34;
    const sparkleY = goal.y + 20 + Math.random() * 42;
    addParticles(sparkleX, sparkleY, "#ff5c8a", 4, 1.5, "heart");
    addParticles(sparkleX + 4, sparkleY - 8, "#ffd166", 4, 1.2);
  }

  if (game.cutsceneTimer >= 110 && game.cutsceneStage === 0) {
    game.cutsceneStage = 1;
    game.screenShake = 3;
    const goal = getLevel().goal;
    addFlash(goal.x + 40, goal.y + 42, "#ffd166", 26, 32);
    addParticles(goal.x + 40, goal.y + 42, "#ff5c8a", 14, 2.3, "heart");
    addParticles(goal.x + 40, goal.y + 42, "#ffd166", 16, 2.5);
    playSound("rescue");
  }

  if (game.cutsceneTimer >= CUTSCENE_DURATION) {
    game.state = "victory";
    game.letterUnlocked = true;
    game.pauseLabel = "";
    updateUiState();
  }
}

function activateCheckpoint(level, player) {
  if (!level.checkpoint || game.activeCheckpoint === level.checkpoint) {
    return;
  }

  if (rectsOverlap(player, level.checkpoint)) {
    game.activeCheckpoint = level.checkpoint;
    game.message = level.checkpoint.label;
    game.messageTimer = 130;
    addFlash(level.checkpoint.x + 12, level.checkpoint.y + 26, "#87f0ff", 14, 22);
    addParticles(level.checkpoint.x + 12, level.checkpoint.y + 20, "#87f0ff", 10, 1.8);
    playSound("checkpoint");
  }
}

function resolvePlatformCollisions(player, platforms, axis) {
  for (const platform of platforms) {
    if (!rectsOverlap(player, platform)) {
      continue;
    }

    if (axis === "x") {
      if (player.vx > 0) {
        player.x = platform.x - player.width;
      } else if (player.vx < 0) {
        player.x = platform.x + platform.width;
      }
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

function failLevel() {
  const player = game.player;
  game.deaths += 1;
  addFlash(player.x + player.width / 2, player.y + player.height / 2, "#ff5c8a", 14, 24);
  addParticles(player.x + player.width / 2, player.y + player.height / 2, "#ff5c8a", 12, 2.2);
  game.screenShake = 5;
  playSound("death");
  spawnPlayer();
  game.message = game.activeCheckpoint ? "De volta ao checkpoint! Você consegue! ✨" : levelMessages[game.levelIndex];
  game.messageTimer = 120;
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
    updateMovingPlatforms(getLevel());
  }
}

// ============================================================================
// RENDERIZAÇÃO
// ============================================================================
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
    drawMenu();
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
    drawPauseOverlay();
  } else if (game.state === "victory") {
    drawVictory();
  }

  ctx.restore();
  drawPostProcessing(level);
}

function getSceneZoom() {
  if (game.state === "transition") {
    const total = TRANSITION_HALF_DURATION * 2;
    const progress = game.transitionTimer / total;
    return 1 + Math.sin(progress * Math.PI) * 0.1;
  }

  if (game.state === "cutscene") {
    return 1.03 + Math.min(0.05, (game.cutsceneTimer / CUTSCENE_DURATION) * 0.05);
  }

  if (game.state === "victory") {
    return 1.01 + Math.sin(game.tick * 0.02) * 0.008;
  }

  return 1;
}

function drawPostProcessing(level) {
  const profile = getPostProcessProfile(level);

  ctx.save();
  ctx.globalCompositeOperation = "screen";

  const skyBloom = ctx.createRadialGradient(
    profile.primaryX,
    profile.primaryY,
    18,
    profile.primaryX,
    profile.primaryY,
    profile.primaryRadius
  );
  skyBloom.addColorStop(0, hexToRgba(profile.bloomColor, profile.bloomStrength));
  skyBloom.addColorStop(0.42, hexToRgba(profile.bloomColor, profile.bloomStrength * 0.4));
  skyBloom.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = skyBloom;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  const horizonBloom = ctx.createRadialGradient(
    WIDTH / 2,
    HEIGHT - 26,
    24,
    WIDTH / 2,
    HEIGHT - 26,
    420
  );
  horizonBloom.addColorStop(0, hexToRgba("#ff9b54", profile.horizonStrength));
  horizonBloom.addColorStop(0.45, hexToRgba("#ff5c8a", profile.horizonStrength * 0.42));
  horizonBloom.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = horizonBloom;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  ctx.restore();

  ctx.save();
  const vignette = ctx.createRadialGradient(
    WIDTH / 2,
    HEIGHT / 2,
    WIDTH * 0.2,
    WIDTH / 2,
    HEIGHT / 2,
    WIDTH * 0.76
  );
  vignette.addColorStop(0, "rgba(0, 0, 0, 0)");
  vignette.addColorStop(0.62, "rgba(10, 7, 18, 0.05)");
  vignette.addColorStop(1, `rgba(10, 7, 18, ${profile.vignetteStrength})`);
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.restore();

  drawScanlines(profile.scanlineStrength);
}

function getPostProcessProfile(level) {
  if (game.state === "menu") {
    return {
      bloomColor: "#ffd166",
      bloomStrength: 0.2,
      horizonStrength: 0.12,
      scanlineStrength: 0.04,
      vignetteStrength: 0.34,
      primaryX: WIDTH * 0.68,
      primaryY: 120,
      primaryRadius: 320,
    };
  }

  if (game.state === "victory") {
    return {
      bloomColor: "#ffd166",
      bloomStrength: 0.24,
      horizonStrength: 0.15,
      scanlineStrength: 0.04,
      vignetteStrength: 0.36,
      primaryX: WIDTH / 2,
      primaryY: 148,
      primaryRadius: 340,
    };
  }

  return {
    bloomColor: level.skyGlow,
    bloomStrength: game.state === "transition" ? 0.22 : 0.15,
    horizonStrength: game.state === "transition" ? 0.11 : 0.08,
    scanlineStrength: game.state === "paused" ? 0.06 : 0.035,
    vignetteStrength: game.state === "paused" ? 0.4 : 0.28,
    primaryX: WIDTH * 0.74,
    primaryY: 118,
    primaryRadius: 270,
  };
}

function drawScanlines(strength) {
  ctx.save();
  ctx.fillStyle = `rgba(9, 7, 16, ${strength})`;
  for (let y = 0; y < HEIGHT; y += 4) {
    ctx.fillRect(0, y, WIDTH, 1);
  }
  ctx.restore();
}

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
      if (ch === "." || ch === " ") {
        continue;
      }
      const color = palette[ch];
      if (!color) {
        continue;
      }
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

const PIXEL_HEART_PALETTE = {
  k: "#2b0918",
  R: "#ff3b6b",
  D: "#be123c",
  P: "#ff8fab",
  W: "#ffffff",
};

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

const PIXEL_STAR_PALETTE = {
  k: "#451a03",
  W: "#fffbeb",
  Y: "#ffd166",
  G: "#f59e0b",
};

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
  const pal = {
    ...PIXEL_HEART_PALETTE,
    R: color || "#ff3b6b",
  };
  drawPixelGrid(PIXEL_HEART_GRID, pal, cx - (11 * px) / 2, cy - (10 * px) / 2, px);
}

function drawStarShape(cx, cy, outerR, innerR, color) {
  const px = Math.max(1.2, outerR / 6.5);
  const pal = {
    ...PIXEL_STAR_PALETTE,
    Y: color || "#ffd166",
  };
  drawPixelGrid(PIXEL_STAR_GRID, pal, cx - (13 * px) / 2, cy - (13 * px) / 2, px);
}

function drawChristmasTree(baseX, baseY, scale = 1, starLit = true) {
  ctx.save();
  ctx.translate(Math.round(baseX), Math.round(baseY));
  ctx.scale(scale, scale);

  // Sombra nevada no chão
  ctx.fillStyle = "rgba(8, 5, 18, 0.45)";
  ctx.fillRect(-52, -4, 104, 8);

  // Tronco em pixel art com contorno e textura
  ctx.fillStyle = "#1c0f0a";
  ctx.fillRect(-14, -26, 28, 26);
  ctx.fillStyle = "#6b3e26";
  ctx.fillRect(-10, -24, 20, 24);
  ctx.fillStyle = "#8c5434";
  ctx.fillRect(-8, -24, 6, 22);
  ctx.fillStyle = "#4a2818";
  ctx.fillRect(4, -24, 6, 24);

  // Camadas pixeladas da árvore (degraus 16-bit com contorno escuro, 3 tons de pinheiro e neve)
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

      // Contorno escuro
      ctx.fillStyle = "#082213";
      ctx.fillRect(-halfW - px, y, (halfW + px) * 2, px);
      // Verde escuro base
      ctx.fillStyle = "#14532d";
      ctx.fillRect(-halfW, y, halfW * 2, px);
      // Verde médio à esquerda/centro (iluminação da lua)
      ctx.fillStyle = "#15803d";
      ctx.fillRect(-halfW + px, y, Math.max(px, Math.floor((halfW * 1.3) / px) * px), px);
      // Brilho verde claro nas bordas esquerdas
      if (halfW >= 12) {
        ctx.fillStyle = "#22c55e";
        ctx.fillRect(-halfW + px, y, px * 2, px);
      }

      // Neve fofa nos cantos inferiores de cada camada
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

  // Guirlanda dourada pixelada
  const garlandDots = [
    [-34, -30], [-22, -26], [-10, -24], [4, -26], [18, -30], [32, -34],
    [-26, -64], [-14, -60], [-2, -58], [10, -60], [24, -66],
    [-16, -94], [-4, -90], [8, -92], [18, -96],
  ];
  for (const [gx, gy] of garlandDots) {
    ctx.fillStyle = "#b45309";
    ctx.fillRect(gx - 2, gy - 2, 6, 4);
    ctx.fillStyle = "#ffd166";
    ctx.fillRect(gx - 2, gy - 2, 4, 2);
  }

  // Bolinhas pixeladas piscando
  const ornaments = [
    { x: -30, y: -38, c: "#ff3b6b", hi: "#ffd6e0" },
    { x: 24, y: -34, c: "#ffd166", hi: "#fffbeb" },
    { x: -8, y: -44, c: "#38bdf8", hi: "#e0f2fe" },
    { x: -20, y: -72, c: "#ffd166", hi: "#fffbeb" },
    { x: 16, y: -74, c: "#ff3b6b", hi: "#ffd6e0" },
    { x: 2, y: -82, c: "#c084fc", hi: "#f3e8ff" },
    { x: -12, y: -102, c: "#38bdf8", hi: "#e0f2fe" },
    { x: 10, y: -106, c: "#ff3b6b", hi: "#ffd6e0" },
    { x: 0, y: -124, c: "#ffd166", hi: "#fffbeb" },
  ];

  ornaments.forEach((orb, idx) => {
    const twinkle = 0.55 + Math.sin(game.tick * 0.1 + idx * 1.35) * 0.4;
    ctx.fillStyle = hexToRgba(orb.c, twinkle * 0.38);
    ctx.fillRect(orb.x - 6, orb.y - 6, 12, 12);
    ctx.fillStyle = "#120c1c";
    ctx.fillRect(orb.x - 4, orb.y - 4, 8, 8);
    ctx.fillStyle = orb.c;
    ctx.fillRect(orb.x - 3, orb.y - 3, 6, 6);
    ctx.fillStyle = orb.hi;
    ctx.fillRect(orb.x - 2, orb.y - 2, 2, 2);
  });

  // Presentinhos pixelados embaixo da árvore!
  const miniGifts = [
    { x: -42, w: 18, h: 14, box: "#e11d48", hi: "#fb7185", rib: "#ffd166" },
    { x: -22, w: 14, h: 11, box: "#0284c7", hi: "#38bdf8", rib: "#ffffff" },
    { x: 20, w: 20, h: 15, box: "#7c3aed", hi: "#a78bfa", rib: "#ffd166" },
  ];
  for (const g of miniGifts) {
    ctx.fillStyle = "#120c1c";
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

  // Estrela de Natal pixelada no topo
  const starY = -152;
  if (starLit) {
    const glow = 0.36 + Math.sin(game.tick * 0.1) * 0.18;
    ctx.fillStyle = `rgba(255, 209, 102, ${glow})`;
    ctx.beginPath();
    ctx.arc(0, starY, 24, 0, Math.PI * 2);
    ctx.fill();
    drawStarShape(0, starY, 15, 6, "#ffd166");
  } else {
    drawStarShape(0, starY, 11, 5, "rgba(255, 209, 102, 0.35)");
  }

  ctx.restore();
}

function drawAurora(level) {
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const ribbons = [
    { yBase: 72, amp: 18, speed: 0.018, color: level.isBonusChristmas ? "#34d399" : "#38bdf8", alpha: 0.13 },
    { yBase: 104, amp: 24, speed: 0.013, color: level.isBonusChristmas ? "#fb7185" : "#a78bfa", alpha: 0.11 },
    { yBase: 54, amp: 14, speed: 0.022, color: "#ffd166", alpha: level.isBonusChristmas ? 0.1 : 0.06 },
  ];

  for (const r of ribbons) {
    const step = 12;
    for (let x = 0; x < WIDTH; x += step) {
      const wave =
        Math.sin(x * 0.008 + game.tick * r.speed) * r.amp +
        Math.cos(x * 0.017 - game.tick * r.speed * 0.7) * (r.amp * 0.45);
      const y = Math.round(r.yBase + wave);
      const colH = 38 + Math.round(Math.sin(x * 0.014 + game.tick * 0.02) * 14);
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

function drawMountainRange(factor, fillColor, snowColor, peaks) {
  const offset = -(game.player.x * factor) - game.tick * factor * 0.12;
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

    // Neve no cume da montanha (estilo Celeste!)
    ctx.fillStyle = snowColor;
    ctx.beginPath();
    ctx.moveTo(x, topY);
    ctx.lineTo(x - peak.w * 0.17, topY + peak.h * 0.34);
    ctx.lineTo(x - peak.w * 0.05, topY + peak.h * 0.26);
    ctx.lineTo(x + peak.w * 0.04, topY + peak.h * 0.36);
    ctx.lineTo(x + peak.w * 0.16, topY + peak.h * 0.32);
    ctx.closePath();
    ctx.fill();
  }
}

function drawPineSilhouette(x, baseY, h, color, snowColor) {
  const layers = 3;
  for (let i = 0; i < layers; i += 1) {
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

function drawVillageLayer(level, factor, wallColor, roofColor, houses) {
  const offset = -(game.player.x * factor) - game.tick * factor * 0.22;
  const baseY = 448;

  for (let idx = 0; idx < houses.length; idx += 1) {
    const house = houses[idx];
    const x = Math.round(wrapX(house.x + offset, -200, WIDTH + 120));
    const topY = baseY - house.h;

    if (house.pine) {
      drawPineSilhouette(x + house.w / 2, baseY, house.h, wallColor, "rgba(219, 234, 254, 0.22)");
      continue;
    }

    // Corpo da casinha
    ctx.fillStyle = wallColor;
    ctx.fillRect(x, topY, house.w, house.h);

    // Chaminé com fumacinha pixelada subindo!
    if (house.chimney) {
      const cx = x + house.w - 22;
      const cy = topY - 26;
      ctx.fillStyle = roofColor;
      ctx.fillRect(cx, cy, 12, 22);
      ctx.fillStyle = "#dbeafe";
      ctx.fillRect(cx - 2, cy, 16, 3);

      for (let s = 0; s < 3; s += 1) {
        const phase = ((game.tick * 0.025) + s * 0.34 + idx * 0.19) % 1;
        const sx = cx + 4 + Math.sin(phase * 5 + idx) * 6 + phase * 10;
        const sy = cy - 4 - phase * 34;
        const size = 4 + Math.floor(phase * 5);
        ctx.fillStyle = `rgba(226, 232, 240, ${(1 - phase) * 0.24})`;
        ctx.fillRect(Math.round(sx), Math.round(sy), size, size);
      }
    }

    // Telhado inclinado nevado
    if (house.pitched) {
      ctx.fillStyle = roofColor;
      ctx.beginPath();
      ctx.moveTo(x - 6, topY + 2);
      ctx.lineTo(x + house.w / 2, topY - 24);
      ctx.lineTo(x + house.w + 6, topY + 2);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = "rgba(224, 242, 254, 0.5)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x - 6, topY + 1);
      ctx.lineTo(x + house.w / 2, topY - 24);
      ctx.lineTo(x + house.w + 6, topY + 1);
      ctx.stroke();
    } else {
      ctx.fillStyle = "rgba(224, 242, 254, 0.28)";
      ctx.fillRect(x - 2, topY, house.w + 4, 4);
    }

    // Janelinhas quentes acesas (amarelo natalino aconchegante!)
    const cols = Math.max(1, Math.floor((house.w - 18) / 22));
    const rows = Math.max(1, Math.min(3, Math.floor((house.h - 24) / 28)));
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        if ((r + c + idx) % 3 === 2) {
          continue;
        }
        const wx = x + 12 + c * 22;
        const wy = topY + 14 + r * 26;
        const warm = (r + c + idx) % 2 === 0;
        ctx.fillStyle = warm ? "rgba(255, 209, 102, 0.55)" : hexToRgba(level.skyGlow, 0.3);
        ctx.fillRect(wx, wy, 10, 14);
        // Cruz da janela
        ctx.fillStyle = wallColor;
        ctx.fillRect(wx + 4, wy, 2, 14);
        ctx.fillRect(wx, wy + 6, 10, 2);
      }
    }
  }
}

function drawBackground(level) {
  ctx.imageSmoothingEnabled = false;

  const gradient = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  gradient.addColorStop(0, level.isBonusChristmas ? "#100c2b" : "#181036");
  gradient.addColorStop(0.5, "#1f153d");
  gradient.addColorStop(1, "#120b24");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Aurora Boreal natalina no céu!
  drawAurora(level);

  // Estrelas 16-bit (algumas em formato de cruzinha brilhante)
  for (let i = 0; i < 46; i += 1) {
    const x = Math.round(((i * 173) + game.tick * 0.14) % WIDTH);
    const y = (i * 83) % 210;
    const twinkle = 0.35 + Math.sin(game.tick * 0.06 + i * 1.3) * 0.55;
    const col = i % 4 === 0 ? `rgba(255, 243, 196, ${twinkle})` : `rgba(219, 234, 254, ${twinkle})`;
    ctx.fillStyle = col;
    if (i % 7 === 0) {
      ctx.fillRect(x - 2, y, 6, 2);
      ctx.fillRect(x, y - 2, 2, 6);
    } else {
      ctx.fillRect(x, y, 2, 2);
    }
  }

  // Lua pixelada com halo e crateras sutis
  const playerX = game.player.x;
  const moonX = Math.round(764 - playerX * 0.025);
  const moonY = Math.round(104 + Math.sin(game.tick * 0.012) * 3);
  ctx.fillStyle = hexToRgba(level.skyGlow, 0.14);
  ctx.beginPath();
  ctx.arc(moonX, moonY, 92, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255, 248, 220, 0.22)";
  ctx.beginPath();
  ctx.arc(moonX, moonY, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fef3c7";
  ctx.beginPath();
  ctx.arc(moonX, moonY, 30, 0, Math.PI * 2);
  ctx.fill();
  // Crateras pixeladas
  ctx.fillStyle = "#fde68a";
  ctx.fillRect(moonX - 12, moonY - 8, 8, 6);
  ctx.fillRect(moonX + 6, moonY + 4, 10, 8);
  ctx.fillRect(moonX - 6, moonY + 10, 6, 6);

  // Camada 1: Montanhas nevadas ao longe (estilo Celeste)
  drawMountainRange(0.035, "#191233", "rgba(219, 234, 254, 0.22)", [
    { x: 110, w: 320, h: 175 },
    { x: 370, w: 380, h: 215 },
    { x: 670, w: 340, h: 185 },
    { x: 960, w: 360, h: 205 },
  ]);

  // Camada 2: Cidadezinha natalina e pinheiros ao fundo
  drawVillageLayer(level, 0.08, "#1b1331", "#281c47", [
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

  // Camada 3: Telhados próximos com chaminés soltando fumacinha
  drawVillageLayer(level, 0.15, "#24183d", "#342357", [
    { x: 40, w: 108, h: 92, pitched: true, chimney: true },
    { x: 210, w: 68, h: 96, pine: true },
    { x: 310, w: 118, h: 104, pitched: true, chimney: true },
    { x: 495, w: 96, h: 86, pitched: false },
    { x: 640, w: 114, h: 108, pitched: true, chimney: true },
    { x: 820, w: 70, h: 92, pine: true },
  ]);

  // Solo escuro ao fundo
  ctx.fillStyle = "#0b0716";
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
      const s = flake.size > 2.6 ? 3 : 2;
      ctx.fillRect(fx, fy, s, s);
    }
  }
}

function wrapX(value, min, max) {
  const span = max - min;
  let result = value;
  while (result < min) {
    result += span;
  }
  while (result > max) {
    result -= span;
  }
  return result;
}

function drawFairyLights(x, y, width) {
  const colors = ["#ff3b6b", "#ffd166", "#4ade80", "#38bdf8"];
  const spacing = 20;
  const count = Math.max(2, Math.floor((width - 10) / spacing));
  ctx.strokeStyle = "rgba(226, 232, 240, 0.22)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x + 6, y);
  for (let i = 0; i <= count; i += 1) {
    const lx = x + 6 + (i * (width - 12)) / count;
    const sag = i % 2 === 0 ? 1 : 5;
    ctx.lineTo(lx, y + sag);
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
  // Árvore de Natal gigante pixelada na Fase 4 Bônus
  if (level.treePos) {
    drawChristmasTree(level.treePos.x, level.treePos.y, 0.94, game.endingUnlocked);
  }

  for (const platform of level.platforms) {
    drawPlatform(platform);
  }

  for (const hazard of level.hazards) {
    drawHazard(hazard);
  }

  if (level.trampolines) {
    for (const tramp of level.trampolines) {
      drawTrampoline(tramp);
    }
  }

  drawCheckpoint(level.checkpoint);

  // Corações coletáveis
  if (level.hearts) {
    for (const heart of level.hearts) {
      if (!game.collectedHearts.has(heart.id)) {
        drawCollectibleHeart(heart);
      }
    }
  }

  if (!game.collectedKey) {
    drawKey(level.key);
  }

  drawGoal(level.goal);
  drawPlayer(getRenderedPlayer());

  // Flashes
  for (const flash of game.flashes) {
    const ratio = Math.max(0, Math.min(1, flash.life / (flash.maxLife || 24)));
    ctx.strokeStyle = hexToRgba(flash.color, ratio * 0.88);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(flash.x, flash.y, flash.radius, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Partículas pixeladas (quadradinhos brilhantes e corações pixel)
  for (const particle of game.particles) {
    if (particle.shape === "heart") {
      drawHeartShape(particle.x, particle.y, particle.radius * 1.4, particle.color);
    } else {
      const s = Math.max(2, Math.round(particle.radius * 1.6));
      ctx.fillStyle = particle.color;
      ctx.fillRect(Math.round(particle.x - s / 2), Math.round(particle.y - s / 2), s, s);
    }
  }

  // Textos flutuantes (+❤️)
  ctx.textAlign = "center";
  ctx.font = "bold 16px Arial";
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

function drawPlatform(platform) {
  const x = Math.round(platform.x);
  const y = Math.round(platform.y);
  const w = Math.round(platform.width);
  const h = Math.round(platform.height);

  // Contorno escuro 16-bit
  ctx.fillStyle = "#0e081a";
  ctx.fillRect(x - 2, y - 2, w + 4, h + 4);

  if (platform.moving) {
    // Plataforma mágica de cristal de gelo & ouro (Fase 4)
    ctx.fillStyle = "#1e3a5f";
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = "#0284c7";
    ctx.fillRect(x + 2, y + 6, w - 4, h - 8);
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(x + 4, y + 8, w - 8, 3);
    // Runas douradas
    for (let rx = x + 12; rx < x + w - 12; rx += 22) {
      ctx.fillStyle = "#ffd166";
      ctx.fillRect(rx, y + 9, 8, 4);
    }
  } else {
    // Alvenaria pixelada (tijolinhos de pedra escura)
    ctx.fillStyle = "#261a3b";
    ctx.fillRect(x, y, w, h);

    const brickW = 16;
    const brickH = 10;
    for (let by = y + 6; by < y + h - 2; by += brickH) {
      const rowIdx = Math.floor((by - y) / brickH);
      const startOffset = (rowIdx % 2) * 8;
      // Linha horizontal de rejunte
      ctx.fillStyle = "#170f26";
      ctx.fillRect(x, by, w, 2);
      for (let bx = x + startOffset; bx < x + w - 2; bx += brickW) {
        ctx.fillStyle = "#170f26";
        ctx.fillRect(bx, by, 2, Math.min(brickH, y + h - by));
        // Brilho sutil no tijolinho
        if ((bx + by) % 3 === 0 && bx + 10 < x + w) {
          ctx.fillStyle = "#352552";
          ctx.fillRect(bx + 3, by + 3, 6, 3);
        }
      }
    }

    // Friso de madeira/pedra na base das plataformas aéreas
    if (h <= 24) {
      ctx.fillStyle = "#140d21";
      ctx.fillRect(x, y + h - 3, w, 3);
    }
  }

  // Neve fofa ondulada (scalloped 16-bit snowcap!)
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(x, y - 2, w, 5);
  ctx.fillStyle = "#dbeafe";
  ctx.fillRect(x + 2, y + 2, w - 4, 3);
  for (let sx = x + 4; sx < x + w - 8; sx += 14) {
    const drop = (Math.floor(sx / 14) % 2 === 0) ? 4 : 2;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(sx, y + 3, 8, drop);
    ctx.fillStyle = "#93c5fd";
    ctx.fillRect(sx + 1, y + 3 + drop, 6, 2);
  }

  // Pingentes de gelo (icicles) + pisca-piscas nas plataformas aéreas
  if (h <= 24) {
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

  // Brilho dourado suave
  ctx.fillStyle = "rgba(255, 209, 102, 0.2)";
  ctx.fillRect(x - 4, y - 6, w + 8, h + 8);

  // Contorno 16-bit
  ctx.fillStyle = "#180b1f";
  ctx.fillRect(x - 2, y - 2, w + 4, h + 4);

  // Caixa de presente com sombreamento 3D
  ctx.fillStyle = tramp.box || "#e11d48";
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
  ctx.fillRect(x, y, 6, h);
  ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
  ctx.fillRect(x + w - 6, y, 6, h);

  // Tampa superior mais clara
  ctx.fillStyle = tramp.box || "#e11d48";
  ctx.fillRect(x - 2, y, w + 4, 7);
  ctx.fillStyle = "rgba(255, 255, 255, 0.25)";
  ctx.fillRect(x - 2, y, w + 4, 2);

  // Fitas
  ctx.fillStyle = tramp.ribbon || "#ffd166";
  ctx.fillRect(x + Math.floor(w / 2) - 4, y, 8, h);
  ctx.fillRect(x, y + Math.floor(h / 2) - 2, w, 5);
  ctx.fillStyle = "#fffbeb";
  ctx.fillRect(x + Math.floor(w / 2) - 2, y, 2, h);

  // Lacinho pixelado no topo
  const mid = x + Math.floor(w / 2);
  ctx.fillStyle = "#180b1f";
  ctx.fillRect(mid - 12, y - 8, 24, 8);
  ctx.fillStyle = tramp.ribbon || "#ffd166";
  ctx.fillRect(mid - 10, y - 6, 8, 5);
  ctx.fillRect(mid + 2, y - 6, 8, 5);
  ctx.fillStyle = "#fffbeb";
  ctx.fillRect(mid - 2, y - 5, 4, 4);

  // Setinha pixelada animada indicando pula-pula
  const bob = Math.round(Math.sin(game.tick * 0.14) * 3);
  ctx.fillStyle = "#ffd166";
  ctx.fillRect(mid - 2, y - 20 + bob, 4, 2);
  ctx.fillRect(mid - 4, y - 18 + bob, 8, 2);
  ctx.fillRect(mid - 6, y - 16 + bob, 12, 2);
}

function drawCollectibleHeart(heart) {
  const bob = Math.sin(game.tick * 0.09 + heart.x * 0.05) * 4;
  const pulse = 1 + Math.sin(game.tick * 0.12 + heart.y) * 0.08;
  const hx = Math.round(heart.x);
  const hy = Math.round(heart.y + bob);
  ctx.fillStyle = "rgba(255, 59, 107, 0.24)";
  ctx.beginPath();
  ctx.arc(hx, hy, 15 * pulse, 0, Math.PI * 2);
  ctx.fill();
  drawHeartShape(hx, hy, 10.5 * pulse, "#ff3b6b");
}

function drawHazard(hazard) {
  const spikeWidth = 18;
  const count = Math.floor(hazard.width / spikeWidth);
  for (let i = 0; i < count; i += 1) {
    const x = Math.round(hazard.x + i * spikeWidth);
    const y = Math.round(hazard.y);
    const h = Math.round(hazard.height);

    // Contorno escuro cristalino
    ctx.fillStyle = "#2b0918";
    ctx.beginPath();
    ctx.moveTo(x - 1, y + h);
    ctx.lineTo(x + spikeWidth / 2, y - 2);
    ctx.lineTo(x + spikeWidth + 1, y + h);
    ctx.closePath();
    ctx.fill();

    // Lado esquerdo brilhante (cristal rosa-gelo)
    ctx.fillStyle = "#fb7185";
    ctx.beginPath();
    ctx.moveTo(x + 1, y + h);
    ctx.lineTo(x + spikeWidth / 2, y + 1);
    ctx.lineTo(x + spikeWidth / 2, y + h);
    ctx.closePath();
    ctx.fill();

    // Lado direito sombreado
    ctx.fillStyle = "#be123c";
    ctx.beginPath();
    ctx.moveTo(x + spikeWidth / 2, y + 1);
    ctx.lineTo(x + spikeWidth - 1, y + h);
    ctx.lineTo(x + spikeWidth / 2, y + h);
    ctx.closePath();
    ctx.fill();

    // Pontinha brilhante branca
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x + Math.floor(spikeWidth / 2) - 1, y + 2, 2, 4);
  }
}

function drawCheckpoint(checkpoint) {
  if (!checkpoint) {
    return;
  }

  const active = game.activeCheckpoint === checkpoint;
  const x = Math.round(checkpoint.x);
  const y = Math.round(checkpoint.y);
  const h = Math.round(checkpoint.height);

  // Poste estilo lampião natalino pixelado!
  ctx.fillStyle = "#120c1c";
  ctx.fillRect(x + 8, y - 4, 8, h + 4);
  ctx.fillStyle = "#475569";
  ctx.fillRect(x + 10, y - 2, 4, h + 2);
  ctx.fillStyle = "#94a3b8";
  ctx.fillRect(x + 10, y - 2, 2, h);

  // Base do lampião
  ctx.fillStyle = "#334155";
  ctx.fillRect(x + 5, y + h - 6, 14, 6);

  // Lanterna no topo
  const lanternY = y - 10;
  if (active) {
    const glow = 0.35 + Math.sin(game.tick * 0.1) * 0.18;
    ctx.fillStyle = `rgba(255, 209, 102, ${glow})`;
    ctx.beginPath();
    ctx.arc(x + 12, lanternY + 4, 22, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#120c1c";
  ctx.fillRect(x + 4, lanternY - 4, 16, 16);
  ctx.fillStyle = active ? "#ffd166" : "#475569";
  ctx.fillRect(x + 6, lanternY - 2, 12, 12);
  if (active) {
    ctx.fillStyle = "#fffbeb";
    ctx.fillRect(x + 8, lanternY, 6, 6);
  }
  // Chapéuzinho de neve no lampião
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(x + 3, lanternY - 6, 18, 3);

  // Bandeirinha lateral
  ctx.fillStyle = active ? "#4ade80" : "#ff4d6d";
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
    ctx.fillStyle = `rgba(255, 209, 102, ${glow})`;
    ctx.beginPath();
    ctx.arc(kx + 12, ky + 12, 24, 0, Math.PI * 2);
    ctx.fill();
    drawStarShape(kx + 12, ky + 12, 15, 6, "#ffd166");
    return;
  }

  ctx.fillStyle = hexToRgba(key.color, 0.26);
  ctx.beginPath();
  ctx.arc(kx + 18, ky + 9, 20, 0, Math.PI * 2);
  ctx.fill();

  const pal = {
    k: "#26122c",
    W: "#ffffff",
    Y: key.color,
    G: key.color === "#87f0ff" ? "#0284c7" : "#d97706",
  };
  drawPixelGrid(PIXEL_KEY_GRID, pal, kx, ky, 2);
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

    // Arco de pedra pixelado do portal
    ctx.fillStyle = "#120c1c";
    ctx.fillRect(gx - 6, gy - 8, gw + 12, gh + 8);
    ctx.fillStyle = "#3b2c59";
    ctx.fillRect(gx - 4, gy - 6, gw + 8, gh + 6);
    // Neve no topo do arco
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(gx - 5, gy - 8, gw + 10, 4);

    // Interior do portal (vórtice pixelado quando aberto!)
    ctx.fillStyle = unlocked ? "#0c2d48" : "#181126";
    ctx.fillRect(gx + 2, gy + 2, gw - 4, gh - 2);

    if (unlocked) {
      const rings = ["#38bdf8", "#818cf8", "#f472b6", "#fef08a"];
      for (let i = 0; i < 4; i += 1) {
        const inset = 4 + i * 4;
        const pulse = Math.round(Math.sin(game.tick * 0.14 - i * 0.9) * 2);
        ctx.strokeStyle = rings[i];
        ctx.lineWidth = 2;
        ctx.strokeRect(gx + inset + pulse, gy + inset, Math.max(4, gw - inset * 2 - pulse * 2), Math.max(6, gh - inset * 2));
      }
      // Estrelinha dourada no topo do arco quando aberto
      drawStarShape(gx + gw / 2, gy - 12, 8, 3.5, "#ffd166");
    } else {
      // Cadeadozinho fechado
      ctx.fillStyle = "#64748b";
      ctx.fillRect(gx + gw / 2 - 5, gy + gh / 2 - 2, 10, 8);
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 2;
      ctx.strokeRect(gx + gw / 2 - 3, gy + gh / 2 - 7, 6, 6);
    }
    return;
  }

  // Resgate natalino: Garoto Emo dentro de um Globo de Neve Mágico!
  const hugging = game.state === "cutscene" && game.cutsceneTimer > 70;
  drawBoy(gx + (hugging ? 26 : 18), gy + 74, hugging);

  if (game.endingUnlocked) {
    const glow = 0.2 + Math.sin(game.tick * 0.1) * 0.1;
    if (game.cageOpenProgress < 0.95) {
      const fade = 1 - game.cageOpenProgress;
      ctx.strokeStyle = hexToRgba("#ffd166", fade);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(gx + gw / 2, gy + gh - 56, 54 + game.cageOpenProgress * 22, Math.PI, Math.PI * 2);
      ctx.stroke();
    }
    // Base dourada do globo
    ctx.fillStyle = "#b45309";
    ctx.fillRect(gx - 4, gy + gh - 8, gw + 8, 8);
    ctx.fillStyle = `rgba(255, 209, 102, ${0.7 + glow})`;
    ctx.fillRect(gx, gy + gh - 6, gw, 4);

    if (hugging) {
      const heartBob = Math.sin(game.tick * 0.14) * 4;
      drawHeartShape(gx + 34, gy + 54 + heartBob, 11, "#ff3b6b");
    }
    return;
  }

  // Globo de Neve de vidro fechado (16-bit mágico!)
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

  ctx.strokeStyle = "rgba(186, 230, 253, 0.72)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, r, Math.PI, Math.PI * 2);
  ctx.lineTo(cx + r, gy + gh - 8);
  ctx.lineTo(cx - r, gy + gh - 8);
  ctx.closePath();
  ctx.stroke();

  // Reflexo de vidro no globo
  ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
  ctx.fillRect(cx - 28, cy - 26, 6, 14);
  ctx.fillRect(cx - 22, cy - 34, 8, 5);

  // Base dourada ornamentada do globo
  ctx.fillStyle = "#451a03";
  ctx.fillRect(gx - 6, gy + gh - 10, gw + 12, 10);
  ctx.fillStyle = "#d97706";
  ctx.fillRect(gx - 4, gy + gh - 8, gw + 8, 8);
  ctx.fillStyle = "#ffd166";
  ctx.fillRect(gx, gy + gh - 6, gw, 3);
}

// ============================================================================
// SPRITES PIXEL ART 16-BIT (DUDA DE OLHOS AZUIS + FELIPE EMO)
// ============================================================================
const DUDA_PALETTE = {
  k: "#140c20", // contorno escuro
  R: "#dc2626", // gorro vermelho
  r: "#f87171", // brilho gorro
  W: "#ffffff", // branco neve / brilho olho / pompom
  w: "#cbd5e1", // sombra branco
  H: "#b45309", // cabelo ruivo sombra
  h: "#ea580c", // cabelo ruivo principal
  l: "#fb923c", // brilho ruivo
  S: "#fde2d6", // pele clara
  s: "#f2bfa8", // pele sombra
  p: "#fb7185", // bochecha rosada
  B: "#1d4ed8", // olho azul profundo
  b: "#38bdf8", // olho azul brilhante!
  C: "#e11d48", // cachecol vermelho
  c: "#fb7185", // cachecol brilho
  J: "#1e1633", // casaco emo escuro
  j: "#332654", // destaque casaco
  P: "#ff5c8a", // coração na blusa
  t: "#2f2442", // botinha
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
  k: "#120b1e",
  R: "#dc2626", // gorro vermelho
  r: "#f87171", // brilho gorro
  W: "#ffffff", // pompom / borda gorro
  w: "#cbd5e1",
  H: "#14111f", // cabelo preto emo
  h: "#2b2440", // brilho cabelo preto
  M: "#e11d48", // mecha vermelha
  m: "#fb7185",
  S: "#f3d4c4", // pele
  s: "#dfbaa6",
  G: "#7dd3fc", // armação óculos
  g: "#e0f2fe", // brilho lente
  E: "#0f172a", // olhos
  b: "#4a3843", // barbinha
  L: "#fb7185", // sorriso feliz
  V: "#16a34a", // cachecol verde
  Y: "#ffd166", // detalhe dourado cachecol
  J: "#1b142c", // roupa preta emo
  j: "#332652",
  P: "#ff5c8a", // detalhe rosa camiseta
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

function drawPlayer(player, customScale = 1) {
  const running = player.grounded && Math.abs(player.vx) > 0.3;
  const airborne = !player.grounded;
  const runToggle = Math.floor(game.tick / 7) % 2 === 0;
  const blink = !airborne && !running && Math.floor(game.tick / 26) % 8 === 0;
  const bob = airborne ? 0 : Math.sin(game.tick * (running ? 0.42 : 0.08)) * 1.2;
  const squash = player.squashTimer ? (player.squashTimer / 8) * 0.1 : 0;

  let sprite = DUDA_IDLE;
  if (airborne) {
    sprite = DUDA_JUMP;
  } else if (running) {
    sprite = runToggle ? DUDA_RUN_A : DUDA_RUN_B;
  } else if (blink) {
    sprite = DUDA_BLINK;
  }

  const px = 2.25 * customScale;
  const spriteW = 18 * px;
  const spriteH = 24 * px;

  ctx.save();
  ctx.translate(Math.round(player.x + player.width / 2), Math.round(player.y + player.height + bob));
  ctx.scale((player.facing < 0 ? -1 : 1) * (1 + squash), 1 - squash);
  drawPixelGrid(sprite, DUDA_PALETTE, -spriteW / 2, -spriteH + 2, px);
  ctx.restore();
}

function drawBoy(x, y, happy = false, customScale = 1) {
  const bob = Math.sin(game.tick * 0.07) * 1.2;
  const px = 2.55 * customScale;
  const sprite = happy ? FELIPE_HAPPY : FELIPE_IDLE;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y + bob));
  drawPixelGrid(sprite, FELIPE_PALETTE, 0, 0, px);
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
// HUD & TELAS
// ============================================================================
function drawHud(level) {
  ctx.fillStyle = "rgba(18, 12, 32, 0.88)";
  ctx.fillRect(16, 14, 320, 110);
  ctx.strokeStyle = "rgba(255, 209, 102, 0.25)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(16, 14, 320, 110);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 19px Arial";
  ctx.fillText(level.name, 30, 40);

  ctx.font = "14px Arial";
  ctx.fillStyle = "#e8dcf4";
  ctx.fillText(`Fase ${game.levelIndex + 1}/${levels.length}`, 30, 64);
  ctx.fillStyle = "#ff8fab";
  ctx.fillText(`❤️ ${game.collectedHearts.size}/${TOTAL_HEARTS}`, 128, 64);
  ctx.fillStyle = "#cbd5e1";
  ctx.fillText(`Quedas: ${game.deaths}`, 226, 64);

  const keyLabel = level.key.isStar ? "Estrela" : "Chave";
  ctx.fillStyle = game.collectedKey ? "#4ade80" : "#ffd166";
  ctx.fillText(game.collectedKey ? `${keyLabel}: ok ✓` : `${keyLabel}: faltando`, 30, 88);

  ctx.fillStyle = game.activeCheckpoint ? "#87f0ff" : "#94a3b8";
  ctx.fillText(game.activeCheckpoint ? "Checkpoint: ativo ✓" : "Checkpoint: nenhum", 30, 110);
}

function drawCenteredBanner(text) {
  const bannerWidth = 376;
  const bannerX = WIDTH - bannerWidth - 16;
  const paddingX = 16;
  const lineHeight = 19;
  const lines = wrapTextLines(text, bannerWidth - paddingX * 2, "15px Arial");
  const bannerHeight = Math.max(52, 22 + lines.length * lineHeight);
  ctx.fillStyle = "rgba(18, 12, 32, 0.9)";
  ctx.fillRect(bannerX, 14, bannerWidth, bannerHeight);
  ctx.strokeStyle = "rgba(255, 209, 102, 0.28)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(bannerX, 14, bannerWidth, bannerHeight);
  ctx.fillStyle = "#fdf4ff";
  ctx.font = "15px Arial";
  ctx.textAlign = "center";
  lines.forEach((line, index) => {
    const y = 36 + index * lineHeight;
    ctx.fillText(line, bannerX + bannerWidth / 2, y);
  });
  ctx.textAlign = "left";
}

function wrapTextLines(text, maxWidth, font) {
  ctx.save();
  ctx.font = font;
  const words = text.split(" ");
  const lines = [];
  let currentLine = "";

  for (const word of words) {
    const candidate = currentLine ? `${currentLine} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth || !currentLine) {
      currentLine = candidate;
    } else {
      lines.push(currentLine);
      currentLine = word;
    }
  }

  if (currentLine) {
    lines.push(currentLine);
  }
  ctx.restore();
  return lines;
}

function drawMenu() {
  const titlePulse = 0.5 + Math.sin(game.tick * 0.045) * 0.14;
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(16, 11, 28, 0.9)";
  ctx.fillRect(108, 48, 744, 444);
  ctx.strokeStyle = "rgba(255, 209, 102, 0.3)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(108, 48, 744, 444);

  drawFairyLights(112, 50, 736);

  ctx.fillStyle = "#ffd166";
  ctx.shadowColor = `rgba(255, 209, 102, ${0.3 + titlePulse * 0.2})`;
  ctx.shadowBlur = 14;
  ctx.fillRect(340, 84, 280, 28);
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#160e26";
  ctx.font = "bold 13px Arial";
  ctx.fillText("EDIÇÃO ESPECIAL DE NATAL <3", WIDTH / 2, 103);

  ctx.fillStyle = "#ff8fab";
  ctx.shadowColor = `rgba(255, 92, 138, ${0.28 + titlePulse * 0.2})`;
  ctx.shadowBlur = 18;
  ctx.font = "bold 44px Arial";
  ctx.fillText("Emo Rescue 🎄", WIDTH / 2, 158);
  ctx.shadowBlur = 0;

  ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
  ctx.beginPath();
  ctx.moveTo(226, 178);
  ctx.lineTo(734, 178);
  ctx.stroke();

  ctx.fillStyle = "#f7ecff";
  ctx.font = "19px Arial";
  ctx.fillText("Guie a garota ruiva por 4 fases natalinas para salvar o garoto emo.", WIDTH / 2, 214);
  ctx.font = "16px Arial";
  ctx.fillStyle = "#d5c6e8";
  ctx.fillText("Colete os 12 corações ❤️ e chegue à Fase Bônus para abrir sua surpresa!", WIDTH / 2, 242);

  // Halo atrás dos personagens + Árvore de Natal no meio!
  ctx.fillStyle = "rgba(255, 77, 109, 0.16)";
  ctx.beginPath();
  ctx.arc(310, 326, 66, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(135, 240, 255, 0.14)";
  ctx.beginPath();
  ctx.arc(650, 326, 68, 0, Math.PI * 2);
  ctx.fill();

  drawChristmasTree(WIDTH / 2, 384, 0.72, true);
  drawPlayer({ x: 296, y: 318, width: 28, height: 52, facing: 1, grounded: true, vx: 0 }, 1.25);
  drawBoy(622, 290, true, 1.2);

  ctx.fillStyle = "#87f0ff";
  ctx.font = "bold 18px Arial";
  ctx.fillText("Pressione Enter, clique ou toque aqui para começar ✨", WIDTH / 2, 434);
  ctx.font = "14px Arial";
  ctx.fillStyle = "#bcaed0";
  ctx.fillText("Feito com carinho por Felipe para Duda ❤️", WIDTH / 2, 466);
  ctx.textAlign = "left";
}

function drawTransitionOverlay() {
  const fade = game.transitionTimer < TRANSITION_HALF_DURATION
    ? game.transitionTimer / TRANSITION_HALF_DURATION
    : 1 - (game.transitionTimer - TRANSITION_HALF_DURATION) / TRANSITION_HALF_DURATION;
  const opacity = Math.max(0, Math.min(1, fade));

  ctx.fillStyle = `rgba(8, 6, 16, ${0.22 + opacity * 0.72})`;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.fillStyle = "#fdf4ff";
  ctx.textAlign = "center";
  ctx.font = "bold 34px Arial";
  ctx.fillText(game.transitionText, WIDTH / 2, HEIGHT / 2 - 12);
  ctx.font = "18px Arial";
  ctx.fillStyle = "#ffd166";
  ctx.fillText("A neve brilhante ilumina o próximo caminho... ❄️✨", WIDTH / 2, HEIGHT / 2 + 28);
  ctx.textAlign = "left";
}

function drawCutsceneOverlay() {
  const barHeight = 56;
  ctx.fillStyle = "rgba(6, 4, 12, 0.9)";
  ctx.fillRect(0, 0, WIDTH, barHeight);
  ctx.fillRect(0, HEIGHT - barHeight, WIDTH, barHeight);

  ctx.fillStyle = "#fdf4ff";
  ctx.textAlign = "center";
  ctx.font = "18px Arial";

  if (game.cutsceneTimer < 72) {
    ctx.fillText("A Estrela de Natal acendeu a árvore e libertou o garoto emo... ⭐🎄", WIDTH / 2, HEIGHT - 20);
  } else if (game.cutsceneTimer < 142) {
    ctx.fillText("Sob a neve brilhante e os pisca-piscas, os dois finalmente se abraçam! ❤️", WIDTH / 2, HEIGHT - 20);
  } else {
    ctx.fillText("Feliz Natal, Duda! Tem uma cartinha especial te esperando... 💌", WIDTH / 2, HEIGHT - 20);
  }

  ctx.textAlign = "left";
}

function drawPauseOverlay() {
  ctx.fillStyle = "rgba(8, 6, 16, 0.8)";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.textAlign = "center";
  ctx.fillStyle = "#f9eefe";
  ctx.font = "bold 42px Arial";
  ctx.fillText("Pausado ❄️", WIDTH / 2, 224);
  ctx.font = "19px Arial";
  ctx.fillStyle = "#d5c6e8";
  ctx.fillText("Pressione P, Esc ou use o botão lateral para retomar.", WIDTH / 2, 268);
  ctx.fillText("Checkpoints e corações coletados continuam salvos.", WIDTH / 2, 300);
  ctx.textAlign = "left";
}

function drawVictory() {
  ctx.fillStyle = "rgba(16, 11, 28, 0.92)";
  ctx.fillRect(96, 38, 768, 456);
  ctx.strokeStyle = "rgba(255, 209, 102, 0.38)";
  ctx.lineWidth = 2;
  ctx.strokeRect(96, 38, 768, 456);

  drawFairyLights(100, 40, 760);

  ctx.textAlign = "center";
  ctx.fillStyle = "#ffd166";
  ctx.font = "bold 16px Arial";
  ctx.fillText("✨ RESGATE DE NATAL CONCLUÍDO ✨", WIDTH / 2, 86);

  ctx.fillStyle = "#ff8fab";
  ctx.font = "bold 40px Arial";
  ctx.fillText("Feliz Natal, Duda! 🎄❤️", WIDTH / 2, 134);

  ctx.fillStyle = "#f7ecff";
  ctx.font = "18px Arial";
  ctx.fillText("Você venceu as 4 fases, acendeu a Árvore de Natal e salvou o garoto emo!", WIDTH / 2, 170);

  // Cena romântica deles juntinhos ao lado da árvore
  drawChristmasTree(WIDTH / 2, 342, 0.84, true);
  drawPlayer({ x: WIDTH / 2 - 96, y: 286, width: 28, height: 52, facing: 1, grounded: true, vx: 0 }, 1.2);
  drawBoy(WIDTH / 2 + 54, 260, true, 1.15);
  const pulseHeart = 1 + Math.sin(game.tick * 0.1) * 0.14;
  drawHeartShape(WIDTH / 2 - 82, 242 + Math.sin(game.tick * 0.08) * 3, 9 * pulseHeart, "#ff3b6b");
  drawHeartShape(WIDTH / 2 + 78, 236 + Math.cos(game.tick * 0.08) * 3, 9 * pulseHeart, "#ff8fab");

  ctx.font = "bold 17px Arial";
  ctx.fillStyle = "#ffd166";
  ctx.fillText(getRunTitle(), WIDTH / 2, 372);

  ctx.font = "16px Arial";
  ctx.fillStyle = "#e8dcf4";
  ctx.fillText(
    `❤️ Corações: ${game.collectedHearts.size}/${TOTAL_HEARTS}   •   ⏱️ Tempo: ${formatDuration(game.runElapsedSec)}   •   Quedas: ${game.deaths}`,
    WIDTH / 2,
    402
  );

  ctx.font = "14px Arial";
  ctx.fillStyle = "#bcaed0";
  ctx.fillText("Clique no botão abaixo para abrir sua cartinha de Natal 💌", WIDTH / 2, 434);
  ctx.textAlign = "left";
}

function drawChromaticGlow(x, y, radius, color, strength) {
  ctx.save();
  ctx.globalCompositeOperation = "screen";

  const cyanGlow = ctx.createRadialGradient(x - 4, y, 4, x - 4, y, radius);
  cyanGlow.addColorStop(0, "rgba(135, 240, 255, 0.2)");
  cyanGlow.addColorStop(0.55, "rgba(135, 240, 255, 0.09)");
  cyanGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = cyanGlow;
  ctx.fillRect(x - radius - 10, y - radius - 10, radius * 2 + 20, radius * 2 + 20);

  const coreGlow = ctx.createRadialGradient(x, y, 2, x, y, radius * 0.72);
  coreGlow.addColorStop(0, hexToRgba(color, strength));
  coreGlow.addColorStop(0.5, hexToRgba(color, strength * 0.42));
  coreGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = coreGlow;
  ctx.fillRect(x - radius - 10, y - radius - 10, radius * 2 + 20, radius * 2 + 20);

  ctx.restore();
}

function drawPortalHeatHaze(goal, strength) {
  const left = goal.x - 12;
  const top = goal.y - 16;
  const width = goal.width + 24;
  const height = goal.height + 32;

  ctx.save();
  ctx.beginPath();
  ctx.rect(left, top, width, height);
  ctx.clip();
  ctx.globalCompositeOperation = "screen";

  for (let index = 0; index < 7; index += 1) {
    const lineY = top + index * (height / 6);
    const wave = Math.sin(game.tick * 0.08 + index * 0.9) * 5;
    const alpha = strength * (0.34 - index * 0.03);
    ctx.fillStyle = `rgba(135, 240, 255, ${Math.max(alpha, 0.03)})`;
    ctx.fillRect(left + 8 + wave, lineY, width - 16, 3);
    ctx.fillStyle = `rgba(255, 209, 102, ${Math.max(alpha * 0.6, 0.02)})`;
    ctx.fillRect(left + 10 - wave * 0.6, lineY + 1, width - 20, 2);
  }

  ctx.restore();
}

// ============================================================================
// LOOP & INPUT
// ============================================================================
function gameLoop() {
  const now = performance.now();
  if (lastFrameTime === null) {
    lastFrameTime = now;
  }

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

  if (steps === MAX_UPDATE_STEPS) {
    frameAccumulator = 0;
  }

  draw();
  requestAnimationFrame(gameLoop);
}

function triggerJumpInput(pressed) {
  if (pressed && !keys.jumpHeld) {
    game.player.jumpBufferTimer = JUMP_BUFFER_FRAMES;
  }
  keys.jump = pressed;
  keys.jumpHeld = pressed;
}

function handleKeyChange(event, pressed) {
  if (pressed) {
    ensureAudioReady();
  }

  const key = event.key.toLowerCase();

  if (game.letterOpen && pressed && key === "escape") {
    closeChristmasLetter();
    return;
  }

  if ((key === "p" || key === "escape") && pressed) {
    togglePause();
    return;
  }

  if (key === "arrowleft" || key === "a") {
    keys.left = pressed;
  }

  if (key === "arrowright" || key === "d") {
    keys.right = pressed;
  }

  if (key === "arrowup" || key === "w" || key === " ") {
    triggerJumpInput(pressed);
  }

  if (pressed && key === "enter") {
    if (game.letterOpen) {
      closeChristmasLetter();
    } else if (game.state === "menu") {
      startGame();
    } else if (game.state === "victory") {
      openChristmasLetter();
    } else if (game.state === "paused") {
      togglePause();
    }
  }
}

function bindTouchControls() {
  const buttons = document.querySelectorAll("[data-control]");

  for (const button of buttons) {
    const control = button.dataset.control;

    const setPressed = (pressed) => {
      button.classList.toggle("is-pressed", pressed);
      if (control === "left") {
        keys.left = pressed;
      }
      if (control === "right") {
        keys.right = pressed;
      }
      if (control === "jump") {
        triggerJumpInput(pressed);
      }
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

if (muteToggleButton) {
  muteToggleButton.addEventListener("click", () => {
    ensureAudioReady();
    game.muted = !game.muted;
    applyMuteState();
  });
}

if (startButton) {
  startButton.addEventListener("click", () => {
    ensureAudioReady();
    if (game.state === "menu" || game.state === "victory") {
      startGame();
    } else {
      restartLevel();
    }
  });
}

if (letterButton) {
  letterButton.addEventListener("click", openChristmasLetter);
}

if (canvasLetterCta) {
  canvasLetterCta.addEventListener("click", openChristmasLetter);
}

if (letterCloseX) {
  letterCloseX.addEventListener("click", closeChristmasLetter);
}

if (letterCloseBtn) {
  letterCloseBtn.addEventListener("click", closeChristmasLetter);
}

if (letterReplayBtn) {
  letterReplayBtn.addEventListener("click", startGame);
}

if (letterModal) {
  letterModal.addEventListener("click", (event) => {
    if (event.target && event.target.hasAttribute("data-close-letter")) {
      closeChristmasLetter();
    }
  });
}

if (phaseSelect) {
  phaseSelect.addEventListener("change", () => {
    game.selectedMenuLevel = Number(phaseSelect.value);
    updateUiState();
  });
}

if (fullscreenButton) {
  fullscreenButton.addEventListener("click", async () => {
    const container = document.getElementById("game-stage") || canvas.parentElement;
    if (!container || !document.fullscreenEnabled) {
      return;
    }

    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await container.requestFullscreen();
      }
    } finally {
      updateUiState();
    }
  });
}

document.addEventListener("fullscreenchange", () => {
  ensureAudioReady();
  updateUiState();
});

document.addEventListener("visibilitychange", () => {
  if (!document.hidden) {
    ensureAudioReady();
  }
});

if (pauseButton) {
  pauseButton.addEventListener("click", () => {
    ensureAudioReady();
    togglePause();
  });
}

window.addEventListener("keydown", (event) => {
  if (["ArrowLeft", "ArrowRight", "ArrowUp", " ", "Escape"].includes(event.key)) {
    event.preventDefault();
  }
  handleKeyChange(event, true);
});

window.addEventListener("keyup", (event) => {
  handleKeyChange(event, false);
});

canvas.addEventListener("pointerdown", () => {
  ensureAudioReady();
  if (game.state === "menu") {
    startGame();
  } else if (game.state === "victory" && !game.letterOpen) {
    openChristmasLetter();
  }
});

// Exposição leve para testes/verificação visual
window.__EMO_RESCUE__ = {
  game,
  levels,
  startGame,
  openChristmasLetter,
  closeChristmasLetter,
};

updateUiState();
bindTouchControls();
draw();
gameLoop();
