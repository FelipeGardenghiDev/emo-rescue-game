// ============================================================================
// 💌 CARTINHA DE NATAL (PERSONALIZE AQUI COMO QUISER!)
// ============================================================================
const CHRISTMAS_LETTER = {
  tag: "Feliz Natal • 2026",
  title: "Para Duda 🎄❤️",
  paragraphs: [
    "Você atravessou os telhados sob a neve, desviou dos espinhos, pulou presentes e me salvou mais uma vez — do jeitinho que você ilumina os meus dias na vida real.",
    "Esse joguinho nasceu como um presente especial pra você, e eu quis atualizar ele com uma fase bônus de Natal pra te lembrar o quanto eu amo ter você ao meu lado em cada fase.",
    "Obrigado por ser minha melhor companhia, meu abrigo e o meu melhor presente. Que o nosso Natal seja cheio de amor, risadas e momentos inesquecíveis juntos.",
    "Te amo muito, Duda! Feliz Natal! ✨❤️",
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

function drawHeartShape(cx, cy, size, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, size * 0.45);
  ctx.bezierCurveTo(-size, -size * 0.15, -size * 0.65, -size * 0.95, 0, -size * 0.35);
  ctx.bezierCurveTo(size * 0.65, -size * 0.95, size, -size * 0.15, 0, size * 0.45);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawStarShape(cx, cy, outerR, innerR, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawChristmasTree(baseX, baseY, scale = 1, starLit = true) {
  ctx.save();
  ctx.translate(baseX, baseY);
  ctx.scale(scale, scale);

  // Tronco
  ctx.fillStyle = "#5a352a";
  ctx.fillRect(-10, -24, 20, 24);

  // Camadas da árvore de Natal
  const tiers = [
    { y: -22, w: 66, h: 46, col: "#14532d" },
    { y: -56, w: 54, h: 42, col: "#166534" },
    { y: -88, w: 40, h: 38, col: "#15803d" },
    { y: -116, w: 26, h: 32, col: "#22c55e" },
  ];

  for (const tier of tiers) {
    ctx.fillStyle = tier.col;
    ctx.beginPath();
    ctx.moveTo(0, tier.y - tier.h);
    ctx.lineTo(-tier.w, tier.y);
    ctx.lineTo(tier.w, tier.y);
    ctx.closePath();
    ctx.fill();

    // Neve suave nas pontinhas
    ctx.strokeStyle = "rgba(235, 248, 255, 0.55)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-tier.w + 4, tier.y - 1);
    ctx.lineTo(tier.w - 4, tier.y - 1);
    ctx.stroke();
  }

  // Bolinhas / pisca-pisca
  const ornaments = [
    { x: -24, y: -34, c: "#ff4d6d" },
    { x: 18, y: -38, c: "#ffd166" },
    { x: -6, y: -50, c: "#87f0ff" },
    { x: -18, y: -70, c: "#ffd166" },
    { x: 14, y: -74, c: "#ff5c8a" },
    { x: 0, y: -96, c: "#87f0ff" },
    { x: -9, y: -112, c: "#ff4d6d" },
    { x: 9, y: -118, c: "#ffd166" },
  ];

  ornaments.forEach((orb, idx) => {
    const twinkle = 0.65 + Math.sin(game.tick * 0.1 + idx * 1.4) * 0.35;
    ctx.fillStyle = hexToRgba(orb.c, twinkle * 0.35);
    ctx.beginPath();
    ctx.arc(orb.x, orb.y, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = orb.c;
    ctx.beginPath();
    ctx.arc(orb.x, orb.y, 3.6, 0, Math.PI * 2);
    ctx.fill();
  });

  // Estrela no topo
  const starY = -154;
  if (starLit) {
    const glow = 0.4 + Math.sin(game.tick * 0.1) * 0.2;
    ctx.fillStyle = `rgba(255, 209, 102, ${glow})`;
    ctx.beginPath();
    ctx.arc(0, starY, 20, 0, Math.PI * 2);
    ctx.fill();
    drawStarShape(0, starY, 13, 5.5, "#ffd166");
  } else {
    drawStarShape(0, starY, 10, 4.5, "rgba(255, 209, 102, 0.32)");
  }

  ctx.restore();
}

function drawBackground(level) {
  const gradient = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  gradient.addColorStop(0, level.isBonusChristmas ? "#1d143d" : "#2a1942");
  gradient.addColorStop(0.55, "#19132e");
  gradient.addColorStop(1, "#100c1c");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Lua cheia natalina
  const playerX = game.player.x;
  const moonX = 752 - playerX * 0.03;
  const moonY = 108 + Math.sin(game.tick * 0.01) * 3;
  ctx.fillStyle = hexToRgba(level.skyGlow, 0.18);
  ctx.beginPath();
  ctx.arc(moonX, moonY, 108, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255, 248, 224, 0.9)";
  ctx.beginPath();
  ctx.arc(moonX, moonY, 32, 0, Math.PI * 2);
  ctx.fill();

  // Estrelas cintilantes
  for (let i = 0; i < 38; i += 1) {
    const x = ((i * 171) + game.tick * 0.22) % WIDTH;
    const y = (i * 89) % 190;
    const twinkle = 0.45 + Math.sin(game.tick * 0.05 + i) * 0.45;
    const size = 1 + (i % 2);
    ctx.fillStyle = i % 3 === 0 ? `rgba(255, 243, 196, ${twinkle})` : `rgba(214, 228, 255, ${twinkle})`;
    ctx.fillRect(x, y, size, size);
  }

  drawParallaxLayer(level, 0.07, "#161026", [
    { x: 40, w: 90, h: 120 },
    { x: 210, w: 60, h: 160 },
    { x: 360, w: 96, h: 130 },
    { x: 580, w: 70, h: 180 },
    { x: 760, w: 110, h: 150 },
  ]);
  drawParallaxLayer(level, 0.14, "#221636", [
    { x: 10, w: 120, h: 84 },
    { x: 170, w: 150, h: 120 },
    { x: 390, w: 92, h: 108 },
    { x: 540, w: 136, h: 132 },
    { x: 720, w: 120, h: 98 },
    { x: 888, w: 68, h: 142 },
  ]);

  ctx.fillStyle = "#0b0814";
  ctx.fillRect(0, 448, WIDTH, HEIGHT - 448);

  drawSnowflakes();
}

function drawSnowflakes() {
  for (const flake of game.snowflakes) {
    ctx.fillStyle = hexToRgba(flake.color, flake.alpha);
    if (flake.crystal) {
      ctx.fillRect(flake.x - flake.size, flake.y - 0.6, flake.size * 2, 1.2);
      ctx.fillRect(flake.x - 0.6, flake.y - flake.size, 1.2, flake.size * 2);
    } else {
      ctx.beginPath();
      ctx.arc(flake.x, flake.y, flake.size * 0.65, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawParallaxLayer(level, factor, color, buildings) {
  const offset = -(game.player.x * factor) - game.tick * factor * 0.25;
  for (const building of buildings) {
    const x = wrapX(building.x + offset, -180, WIDTH + 60);
    const topY = HEIGHT - building.h;
    ctx.fillStyle = color;
    ctx.fillRect(x, topY, building.w, building.h);
    // Neve fina no topo do prédio
    ctx.fillStyle = "rgba(235, 246, 255, 0.16)";
    ctx.fillRect(x, topY, building.w, 3);
    // Janelas
    ctx.fillStyle = hexToRgba(level.skyGlow, 0.14);
    ctx.fillRect(x + 12, topY + 18, 12, 18);
    ctx.fillRect(x + 32, topY + 42, 10, 16);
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
  const colors = ["#ff4d6d", "#ffd166", "#4ade80", "#87f0ff"];
  const spacing = 22;
  const count = Math.max(2, Math.floor((width - 12) / spacing));
  ctx.strokeStyle = "rgba(255, 255, 255, 0.18)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + 6, y);
  for (let i = 0; i <= count; i += 1) {
    const lx = x + 6 + (i * (width - 12)) / count;
    const sag = i % 2 === 0 ? 0 : 4;
    ctx.lineTo(lx, y + sag);
  }
  ctx.stroke();

  for (let i = 0; i <= count; i += 1) {
    const lx = x + 6 + (i * (width - 12)) / count;
    const ly = y + (i % 2 === 0 ? 2 : 5);
    const col = colors[(i + Math.floor(x / 17)) % colors.length];
    const glow = 0.55 + Math.sin(game.tick * 0.08 + i * 1.1) * 0.35;
    ctx.fillStyle = hexToRgba(col, glow * 0.4);
    ctx.beginPath();
    ctx.arc(lx, ly, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(lx, ly, 2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawLevel(level) {
  for (const decor of level.decor) {
    ctx.fillStyle = "#191326";
    ctx.fillRect(decor.x, HEIGHT - decor.h, decor.w, decor.h);
    ctx.fillStyle = "rgba(255, 92, 138, 0.12)";
    ctx.fillRect(decor.x + 10, HEIGHT - decor.h + 12, 12, 22);
  }

  // Árvore de Natal gigante na Fase 4 Bônus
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

  // Flashes (com alpha clamped com segurança!)
  for (const flash of game.flashes) {
    const ratio = Math.max(0, Math.min(1, flash.life / (flash.maxLife || 24)));
    ctx.strokeStyle = hexToRgba(flash.color, ratio * 0.9);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(flash.x, flash.y, flash.radius, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Partículas (círculos e corações)
  for (const particle of game.particles) {
    if (particle.shape === "heart") {
      drawHeartShape(particle.x, particle.y, particle.radius * 1.4, particle.color);
    } else {
      ctx.fillStyle = particle.color;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      ctx.fill();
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
  const level = getLevel();
  const pulse = 0.16 + Math.sin((game.tick + platform.x) * 0.035) * 0.06;
  ctx.fillStyle = hexToRgba(level.skyGlow, 0.14 + pulse);
  ctx.fillRect(platform.x - 3, platform.y - 4, platform.width + 6, 8);

  // Corpo da plataforma
  ctx.fillStyle = platform.moving ? "#292248" : "#271b36";
  ctx.fillRect(platform.x, platform.y, platform.width, platform.height);

  // Camada de neve fofa no topo!
  ctx.fillStyle = "#f2f8ff";
  ctx.fillRect(platform.x, platform.y, platform.width, 5);
  ctx.fillStyle = "#cfe4ff";
  ctx.fillRect(platform.x + 6, platform.y + 4, platform.width - 12, 2);

  // Detalhe lateral luminoso
  ctx.fillStyle = hexToRgba(platform.moving ? "#87f0ff" : level.skyGlow, 0.24);
  ctx.fillRect(platform.x + 8, platform.y + 8, platform.width - 16, 3);

  // Pisca-pisca de Natal embaixo das plataformas aéreas!
  if (platform.height <= 24) {
    drawFairyLights(platform.x, platform.y + platform.height, platform.width);
  }
}

function drawTrampoline(tramp) {
  const squishOffset = tramp.squish * 7;
  const x = tramp.x - tramp.squish * 3;
  const y = tramp.y + squishOffset;
  const w = tramp.width + tramp.squish * 6;
  const h = tramp.height - squishOffset;

  // Glow suave
  ctx.fillStyle = "rgba(255, 209, 102, 0.22)";
  ctx.fillRect(x - 4, y - 4, w + 8, h + 6);

  // Caixa de presente
  ctx.fillStyle = tramp.box || "#ff4d6d";
  ctx.fillRect(x, y, w, h);

  // Fita vertical e horizontal
  ctx.fillStyle = tramp.ribbon || "#ffd166";
  ctx.fillRect(x + w / 2 - 4, y, 8, h);
  ctx.fillRect(x, y + h / 2 - 3, w, 6);

  // Lacinho no topo
  ctx.beginPath();
  ctx.ellipse(x + w / 2 - 6, y - 3, 6, 3.5, -0.3, 0, Math.PI * 2);
  ctx.ellipse(x + w / 2 + 6, y - 3, 6, 3.5, 0.3, 0, Math.PI * 2);
  ctx.fill();

  // Seta discreta indicando pula-pula
  const bob = Math.sin(game.tick * 0.14) * 3;
  ctx.fillStyle = "rgba(255, 245, 200, 0.85)";
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y - 16 + bob);
  ctx.lineTo(x + w / 2 - 6, y - 9 + bob);
  ctx.lineTo(x + w / 2 + 6, y - 9 + bob);
  ctx.closePath();
  ctx.fill();
}

function drawCollectibleHeart(heart) {
  const bob = Math.sin(game.tick * 0.09 + heart.x * 0.05) * 4;
  const pulse = 1 + Math.sin(game.tick * 0.12 + heart.y) * 0.1;
  ctx.save();
  ctx.translate(heart.x, heart.y + bob);
  ctx.fillStyle = "rgba(255, 92, 138, 0.26)";
  ctx.beginPath();
  ctx.arc(0, 0, 14 * pulse, 0, Math.PI * 2);
  ctx.fill();
  drawHeartShape(0, 2, 10 * pulse, "#ff4d6d");
  drawHeartShape(-2, -1, 3.5, "#ffd6e0");
  ctx.restore();
}

function drawHazard(hazard) {
  const spikeWidth = 18;
  const count = Math.floor(hazard.width / spikeWidth);
  for (let i = 0; i < count; i += 1) {
    const x = hazard.x + i * spikeWidth;
    ctx.fillStyle = "#ff4d6d";
    ctx.beginPath();
    ctx.moveTo(x, hazard.y + hazard.height);
    ctx.lineTo(x + spikeWidth / 2, hazard.y);
    ctx.lineTo(x + spikeWidth, hazard.y + hazard.height);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
    ctx.beginPath();
    ctx.moveTo(x + spikeWidth / 2, hazard.y);
    ctx.lineTo(x + spikeWidth / 2 + 3, hazard.y + 7);
    ctx.lineTo(x + spikeWidth / 2 - 2, hazard.y + 7);
    ctx.closePath();
    ctx.fill();
  }
}

function drawCheckpoint(checkpoint) {
  if (!checkpoint) {
    return;
  }

  const active = game.activeCheckpoint === checkpoint;
  const pulse = 0.55 + Math.sin(game.tick * 0.08) * 0.25;
  ctx.fillStyle = active ? `rgba(135, 240, 255, ${0.26 + pulse * 0.16})` : "rgba(135, 240, 255, 0.12)";
  ctx.fillRect(checkpoint.x, checkpoint.y, checkpoint.width, checkpoint.height);
  ctx.strokeStyle = active ? "#87f0ff" : "#5c7b8b";
  ctx.lineWidth = 3;
  ctx.strokeRect(checkpoint.x, checkpoint.y, checkpoint.width, checkpoint.height);

  // Bandeirinha natalina no topo do checkpoint
  ctx.fillStyle = "#f4fbff";
  ctx.fillRect(checkpoint.x + 9, checkpoint.y - 12, 5, 20);
  ctx.fillStyle = active ? "#ffd166" : "#ff5c8a";
  ctx.beginPath();
  ctx.moveTo(checkpoint.x + 14, checkpoint.y - 12);
  ctx.lineTo(checkpoint.x + 30, checkpoint.y - 4);
  ctx.lineTo(checkpoint.x + 14, checkpoint.y + 4);
  ctx.closePath();
  ctx.fill();
}

function drawKey(key) {
  const bob = Math.sin(game.tick * 0.09) * 5;
  ctx.save();
  ctx.translate(key.x, key.y + bob);

  if (key.isStar) {
    // Estrela de Natal brilhante na Fase 4!
    const glow = 0.32 + Math.sin(game.tick * 0.12) * 0.16;
    ctx.fillStyle = `rgba(255, 209, 102, ${glow})`;
    ctx.beginPath();
    ctx.arc(12, 12, 22, 0, Math.PI * 2);
    ctx.fill();
    drawStarShape(12, 12, 15, 6.5, "#ffd166");
    drawStarShape(12, 12, 7, 3, "#fff9db");
    ctx.restore();
    return;
  }

  ctx.fillStyle = hexToRgba(key.color, 0.26);
  ctx.beginPath();
  ctx.arc(16, 11, 18, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = key.color;
  ctx.beginPath();
  ctx.arc(10, 10, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#19132e";
  ctx.beginPath();
  ctx.arc(10, 10, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = key.color;
  ctx.fillRect(17, 7, 18, 6);
  ctx.fillRect(29, 13, 4, 8);
  ctx.fillRect(23, 13, 4, 5);
  ctx.restore();
}

function drawGoal(goal) {
  if (goal.type === "portal") {
    const glow = 0.2 + Math.sin(game.tick * 0.09) * 0.08;
    drawPortalHeatHaze(goal, game.collectedKey ? 0.2 + glow * 0.12 : 0.08);
    drawChromaticGlow(
      goal.x + goal.width / 2,
      goal.y + goal.height / 2,
      Math.max(goal.width, goal.height) + 22,
      game.collectedKey ? "#87f0ff" : "#6f68ff",
      game.collectedKey ? 0.18 + glow * 0.14 : 0.08
    );
    ctx.fillStyle = `rgba(135, 240, 255, ${game.collectedKey ? 0.28 + glow : 0.12})`;
    ctx.fillRect(goal.x - 4, goal.y - 6, goal.width + 8, goal.height + 12);
    ctx.strokeStyle = game.collectedKey ? "#87f0ff" : "#5c566b";
    ctx.lineWidth = 4;
    ctx.strokeRect(goal.x, goal.y, goal.width, goal.height);
    ctx.fillStyle = game.collectedKey ? "rgba(135, 240, 255, 0.16)" : "#21192e";
    ctx.fillRect(goal.x, goal.y, goal.width, goal.height);
    return;
  }

  // Resgate natalino: garoto emo sob a árvore!
  const hugging = game.state === "cutscene" && game.cutsceneTimer > 70;
  drawBoy(goal.x + (hugging ? 34 : 24), goal.y + 68, hugging);

  if (game.endingUnlocked) {
    const doorOffset = 30 * game.cageOpenProgress;
    const glow = 0.22 + Math.sin(game.tick * 0.1) * 0.1;
    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 3;
    ctx.strokeRect(goal.x - 6, goal.y - 4, goal.width + 12, goal.height + 6);
    ctx.fillStyle = `rgba(255, 209, 102, ${glow * (1 - game.cageOpenProgress * 0.5)})`;
    ctx.fillRect(goal.x - 6, goal.y - 4, goal.width + 12, goal.height + 6);

    if (game.cageOpenProgress < 0.95) {
      ctx.fillStyle = "#5c566b";
      ctx.fillRect(goal.x - 8 - doorOffset, goal.y + 18, 5, 48);
      ctx.fillRect(goal.x + goal.width + 3 + doorOffset, goal.y + 36, 5, 48);
    }

    if (hugging) {
      const heartBob = Math.sin(game.tick * 0.14) * 4;
      drawHeartShape(goal.x + 38, goal.y + 52 + heartBob, 11, "#ff4d6d");
    }
    return;
  }

  // Cela / globo de luzes natalino fechado
  ctx.fillStyle = "rgba(135, 240, 255, 0.08)";
  ctx.fillRect(goal.x, goal.y, goal.width, goal.height);
  ctx.strokeStyle = "#7c88a8";
  ctx.lineWidth = 4;
  ctx.strokeRect(goal.x, goal.y, goal.width, goal.height);
  for (let i = 1; i < 4; i += 1) {
    const barX = goal.x + i * (goal.width / 4);
    ctx.beginPath();
    ctx.moveTo(barX, goal.y);
    ctx.lineTo(barX, goal.y + goal.height);
    ctx.stroke();
  }
}

// ============================================================================
// PERSONAGENS (DUDA COM OLHOS CORRIGIDOS + GORRINHO DE NATAL, FELIPE EMO + GORRINHO)
// ============================================================================
function drawSantaHat(x, y, width, pomSwing = 0) {
  // Cone vermelho
  ctx.fillStyle = "#e63946";
  ctx.beginPath();
  ctx.moveTo(x + 1, y);
  ctx.lineTo(x + width * 0.42, y - 13);
  ctx.lineTo(x + width - 1, y);
  ctx.closePath();
  ctx.fill();

  // Ponta dobrada para trás
  ctx.beginPath();
  ctx.moveTo(x + width * 0.35, y - 12);
  ctx.lineTo(x - 3 + pomSwing * 0.5, y - 5);
  ctx.lineTo(x + 4, y - 2);
  ctx.closePath();
  ctx.fill();

  // Barra branca peludinha
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(x - 1, y - 3, width + 2, 4);

  // Pompom branco que balança!
  ctx.beginPath();
  ctx.arc(x - 4 + pomSwing * 0.7, y - 5, 3.2, 0, Math.PI * 2);
  ctx.fill();
}

function drawPlayer(player) {
  const running = player.grounded && Math.abs(player.vx) > 0.3;
  const airborne = !player.grounded;
  const cycle = running ? Math.sin(game.tick * 0.42) : Math.sin(game.tick * 0.08);
  const bob = airborne ? -1.5 : cycle * 1.4;
  const legSwing = running ? cycle * 4 : 0;
  const armSwing = running ? cycle * 3 : 0;
  const fringe = Math.sin(game.tick * 0.16 + player.x * 0.04) * 1.8;
  const squash = player.squashTimer ? (player.squashTimer / 8) * 0.1 : 0;
  const blink = !airborne && Math.floor(game.tick / 26) % 8 === 0;

  ctx.save();
  ctx.translate(player.x + player.width / 2, player.y + player.height + bob);
  ctx.scale((player.facing < 0 ? -1 : 1) * (1 + squash), 1 - squash);
  ctx.translate(-player.width / 2, -player.height);

  // Cabelo ruivo longo atrás
  ctx.fillStyle = "#e85d35";
  ctx.fillRect(4, 10, 8, 22);
  ctx.fillRect(3, 18, 6 + fringe * 0.25, 14);

  // Corpo / roupinha emo preta
  ctx.fillStyle = "#16111f";
  ctx.fillRect(8, 20, 12, 16);
  // Detalhe de coraçãozinho na blusa
  ctx.fillStyle = "#ff5c8a";
  ctx.fillRect(12, 24, 4, 3);

  // Braços
  ctx.fillStyle = "#16111f";
  ctx.fillRect(5 - armSwing * 0.15, 22, 4, 12);
  ctx.fillRect(19 + armSwing * 0.15, 22, 4, 12);

  // Pernas e botinhas
  ctx.fillStyle = "#16111f";
  ctx.fillRect(7 - legSwing * 0.25, 36, 5, 16);
  ctx.fillRect(16 + legSwing * 0.25, 36, 5, 16);
  ctx.fillStyle = "#2f243d";
  ctx.fillRect(7 - legSwing * 0.25, 48, 6, 4);
  ctx.fillRect(16 + legSwing * 0.25, 48, 6, 4);

  // Cachecol natalino fofo
  ctx.fillStyle = "#ff4d6d";
  ctx.fillRect(7, 19, 14, 4);
  ctx.fillRect(6, 22, 4, 7 + fringe * 0.2);

  // Rostinho (y: 6..20)
  ctx.fillStyle = "#f5d4c8";
  ctx.fillRect(8, 6, 13, 13);

  // Bochechinhas rosadas
  ctx.fillStyle = "rgba(255, 110, 140, 0.45)";
  ctx.fillRect(9, 15, 3, 2);
  ctx.fillRect(17, 15, 3, 2);

  // Olhos DENTRO do rosto (bug corrigido!)
  ctx.fillStyle = "#1c1528";
  if (blink) {
    ctx.fillRect(11, 13, 3, 1);
    ctx.fillRect(17, 13, 3, 1);
  } else {
    ctx.fillRect(11, 11, 3, 3);
    ctx.fillRect(17, 11, 3, 3);
    // Brilho nos olhinhos
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(12, 11, 1, 1);
    ctx.fillRect(18, 11, 1, 1);
  }

  // Sorrisinho sutil
  ctx.fillStyle = "#b86b77";
  ctx.fillRect(14, 16, 3, 1);

  // Cabelo ruivo / franja emo por cima
  ctx.fillStyle = "#ff7b54";
  ctx.fillRect(5, 3, 18, 7);
  ctx.fillRect(5, 9, 5, 10);
  ctx.fillRect(10, 8, 11, 3);

  // Gorrinho de Natal com pompom balançando!
  drawSantaHat(6, 5, 17, running ? -cycle * 3 : fringe * 0.6);

  ctx.restore();
}

function drawBoy(x, y, happy = false) {
  const bob = Math.sin(game.tick * 0.07) * 1.4;

  ctx.save();
  ctx.translate(x, y + bob);

  // Corpo emo preto
  ctx.fillStyle = "#18121f";
  ctx.fillRect(6, 26, 22, 28);
  ctx.fillRect(6, 52, 7, 20);
  ctx.fillRect(21, 52, 7, 20);
  ctx.fillRect(3, 28, 4, 18);
  ctx.fillRect(27, 28, 4, 18);

  // Cachecol natalino verde/dourado
  ctx.fillStyle = "#22c55e";
  ctx.fillRect(8, 25, 18, 4);
  ctx.fillStyle = "#ffd166";
  ctx.fillRect(21, 28, 4, 8);

  // Rosto
  ctx.fillStyle = "#efcfbf";
  ctx.fillRect(9, 10, 16, 16);

  // Cabelo preto + mechas vermelhas
  ctx.fillStyle = "#0d0b12";
  ctx.fillRect(7, 4, 20, 10);
  ctx.fillRect(7, 12, 6, 8);
  ctx.fillRect(21, 12, 6, 8);
  ctx.fillStyle = "#d64c56";
  ctx.fillRect(7, 13, 4, 7);
  ctx.fillRect(23, 13, 4, 7);

  // Óculos (sem piscar sobre lentes)
  ctx.strokeStyle = "#9ed7ff";
  ctx.lineWidth = 2;
  ctx.strokeRect(10, 15, 5, 5);
  ctx.strokeRect(19, 15, 5, 5);
  ctx.beginPath();
  ctx.moveTo(15, 16);
  ctx.lineTo(19, 16);
  ctx.stroke();

  ctx.fillStyle = "#050507";
  ctx.fillRect(12, 17, 2, 2);
  ctx.fillRect(21, 17, 2, 2);

  // Barba / sorriso feliz quando resgatado
  ctx.fillStyle = "#3d2f37";
  ctx.fillRect(12, 23, 10, 2);
  if (happy) {
    ctx.fillStyle = "#ff8fab";
    ctx.fillRect(14, 22, 6, 2);
  }

  // Detalhe da camiseta emo
  ctx.fillStyle = "#4b364f";
  ctx.fillRect(12, 32, 10, 8);
  ctx.fillStyle = "#ff5c8a";
  ctx.fillRect(16, 32, 2, 10);

  // Gorrinho de Natal!
  drawSantaHat(8, 6, 18, Math.sin(game.tick * 0.08) * 1.4);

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

  drawChristmasTree(WIDTH / 2, 378, 0.72, true);
  drawPlayer({ x: 294, y: 314, width: 28, height: 52, facing: 1, grounded: true, vx: 2 });
  drawBoy(632, 298, true);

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
  drawChristmasTree(WIDTH / 2, 336, 0.85, true);
  drawPlayer({ x: WIDTH / 2 - 80, y: 278, width: 28, height: 52, facing: 1, grounded: true, vx: 0 });
  drawBoy(WIDTH / 2 + 46, 262, true);
  const pulseHeart = 1 + Math.sin(game.tick * 0.1) * 0.14;
  drawHeartShape(WIDTH / 2 - 66, 250 + Math.sin(game.tick * 0.08) * 3, 9 * pulseHeart, "#ff4d6d");
  drawHeartShape(WIDTH / 2 + 64, 240 + Math.cos(game.tick * 0.08) * 3, 9 * pulseHeart, "#ff8fab");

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
