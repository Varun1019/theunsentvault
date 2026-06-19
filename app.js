/**
 * The Unsent Vault - Interactive Calming Engine & Audio Synthesizer
 */

// ----------------------------------------------------
// STATE & CONFIGURATION
// ----------------------------------------------------
const STATE = {
  currentUser: null,          // { username: string } if logged in
  activeTab: 'all',          // 'all' or 'mine'
  letters: [],               // list of loaded letters
  reportedLetters: [],       // list of reported letter IDs hidden from view
  likedLetters: [],          // list of liked letter IDs
  candleCount: 1243,         // Base counter starting high for 1000 letters
  audioInitialized: false,
  isPlayingAmbient: false,
  lettersPerPage: 15,        // Load 15 letters at a time
  renderedCount: 15          // Track current number of rendered letters
};

// ----------------------------------------------------
// 1000 CONFESSIONS DYNAMIC TEMPLATE GENERATOR
// ----------------------------------------------------
const TEMPLATES = {
  sad: [
    "I still remember [action] [time]. I guess [feeling].",
    "To [subject]: I found your old [item] [time]. It made me realize [feeling].",
    "I thought of you while [action] [time]. [feeling].",
    "I said I was fine with you leaving, but the truth is I still [action] [time]. [feeling].",
    "We haven't spoken since [time]. I wanted to tell you that [feeling].",
    "To [subject]: I saw someone who looked like you [time]. My heart stopped, then I remembered [feeling].",
    "I look at [item] and think of [time]. Why did it have to end like this?",
    "I still visit the cafe where we sat [time]. I order the same coffee, but [feeling]."
  ],
  love: [
    "To [subject]: I never told you, but [action] [time] was the moment I fell in love with you. [feeling].",
    "I love the way you [action] [time]. [feeling].",
    "To [subject]: Even if we are apart [time], you are still the first thing I think of. [feeling].",
    "I wrote your name in the margin of my book [time]. I guess [feeling].",
    "To [subject]: You came into my life [time] and changed everything. [feeling].",
    "I still remember the night we spent [action] [time]. [feeling].",
    "To [subject]: I hope you know that my love for you never faded, even after [time]. [feeling].",
    "I wanted to build a home with you, but instead we built [feeling]."
  ],
  happy: [
    "I finally got the [item] I worked so hard for [time]! I feel like [feeling].",
    "Today I sat in the sun [time] and just breathed. For the first time, [feeling].",
    "To [subject]: Thank you for [action] [time]. It made me feel [feeling].",
    "I laughed until my stomach hurt [time]. I realized [feeling].",
    "Today was a beautiful day. I spent it [action] [time], and [feeling].",
    "I am finally at peace with my past. [feeling] [time].",
    "The rain stopped and the sky cleared [time]. I feel [feeling].",
    "Today I saw [subject] smile [time]. It made me feel like [feeling]."
  ],
  motivational: [
    "To anyone reading this: whatever you are fighting [time], remember [encouragement]. [feeling].",
    "Do not let the weight of [time] ruin the hope of tomorrow. [encouragement].",
    "It is okay to start over. In fact, [encouragement]. [feeling].",
    "Take a deep breath. [encouragement] [time].",
    "To the version of myself [time]: you survived the storm. [encouragement].",
    "Your path is unique. [encouragement]. Don't worry about [time].",
    "Every day is a fresh canvas. [encouragement]. [feeling].",
    "You are stronger than you think. [encouragement] [time]."
  ]
};

const VARIABLES = {
  subject: [
    "the stranger on the subway", "my high school crush", "my ex-best friend", "the person I was in 2018",
    "my first love", "the one who got away", "the doctor who helped me", "my childhood self",
    "the barista who smiled at me", "my sister", "the one who didn't stay", "my future self"
  ],
  action: [
    "walking in the rain", "listening to that old vinyl record", "drinking cold chamomile tea",
    "staring at the stars from the roof", "driving through the city at midnight", "sitting on the winter beach",
    "looking through old polaroids", "reading our old letters", "hearing your favorite song on the radio",
    "watching the sunset on the horizon", "waiting in the airport lounge", "walking through the old bookstore"
  ],
  time: [
    "three years ago", "last night", "in the summer of 2019", "on a rainy Tuesday",
    "when we were young and brave", "just yesterday", "five winters ago", "in the middle of autumn",
    "at 3 o'clock in the morning", "back in high school", "months ago", "when the leaves were falling"
  ],
  item: [
    "handwritten letter", "old cassette tape", "keyring you gave me", "favorite book",
    "worn-out denim jacket", "photo in my wallet", "old recipe card", "birthday card"
  ],
  feeling: {
    sad: [
      "I still carry the sadness with me", "I never got to say goodbye", "it still hurts to think about it",
      "I hope you are happy, even if it's without me", "some words are better left unsaid",
      "I miss the version of me that was with you", "I finally let you go", "it's just a faded memory now"
    ],
    love: [
      "you are still my favorite memory", "my day still starts with thoughts of you", "I would do it all over again",
      "I hope you know you are loved", "some feelings never truly fade", "you were my quiet sanctuary",
      "I still look for your car in every parking lot", "you remain my unwritten chapter"
    ],
    happy: [
      "I am finally happy", "life has a way of working out", "everything is going to be okay",
      "I felt so alive in that moment", "it was a quiet kind of peace", "I'm starting to smile again",
      "the weight has finally lifted", "there is light at the end of the tunnel"
    ],
    motivational: [
      "you have got this", "keep moving forward", "be gentle with yourself", "your story isn't finished yet",
      "trust the timing of your life", "you are capable of beautiful things", "the best is yet to come",
      "there is magic in new beginnings"
    ]
  },
  encouragement: [
    "you are stronger than the storms you are fighting", "every sunset is followed by a sunrise",
    "you don't have to carry the weight of the world", "the dark times only make the light brighter",
    "your scars are proof of your resilience", "it's okay to take it one day at a time",
    "healing is not linear, but it is happening", "you are enough just as you are"
  ]
};

function fillTemplate(template, category) {
  let filled = template;
  
  if (filled.includes('[subject]')) {
    const s = VARIABLES.subject[Math.floor(Math.random() * VARIABLES.subject.length)];
    filled = filled.replace('[subject]', s);
  }
  if (filled.includes('[action]')) {
    const a = VARIABLES.action[Math.floor(Math.random() * VARIABLES.action.length)];
    filled = filled.replace('[action]', a);
  }
  if (filled.includes('[time]')) {
    const t = VARIABLES.time[Math.floor(Math.random() * VARIABLES.time.length)];
    filled = filled.replace('[time]', t);
  }
  if (filled.includes('[item]')) {
    const i = VARIABLES.item[Math.floor(Math.random() * VARIABLES.item.length)];
    filled = filled.replace('[item]', i);
  }
  if (filled.includes('[feeling]')) {
    const fList = VARIABLES.feeling[category];
    const f = fList[Math.floor(Math.random() * fList.length)];
    filled = filled.replace('[feeling]', f);
  }
  if (filled.includes('[encouragement]')) {
    const e = VARIABLES.encouragement[Math.floor(Math.random() * VARIABLES.encouragement.length)];
    filled = filled.replace('[encouragement]', e);
  }
  
  return filled;
}

function generateSeedLetters(count) {
  const letters = [];
  const categories = ['sad', 'love', 'happy', 'motivational'];
  const authors = ["A.L.", "anonymous", "Stranger", "J.M.", "m.h.", "a friend", "S.", "K.C.", "lost", "anon", "stranger", "M.R.", "E.B.", "wanderer", "D.H.", "a soul"];
  
  // Base timestamp is 30 days ago
  const baseTime = Date.now() - 3600000 * 24 * 30;
  
  for (let i = 0; i < count; i++) {
    const category = categories[Math.floor(Math.random() * categories.length)];
    const templates = TEMPLATES[category];
    const template = templates[Math.floor(Math.random() * templates.length)];
    const body = fillTemplate(template, category);
    
    const author = Math.random() < 0.25 ? 'anonymous' : authors[Math.floor(Math.random() * authors.length)];
    const createdAt = new Date(baseTime + Math.random() * (3600000 * 24 * 30)).toISOString();
    const likes = Math.floor(Math.random() * 85);
    
    letters.push({
      id: 'vault-' + (1000000 + i),
      body: body,
      author: author,
      category: category,
      createdAt: createdAt,
      likes: likes,
      userId: null,
      isSeed: true
    });
  }
  
  return letters;
}

/**
 * Client-side lightweight sentiment/topic keyword classifier
 */
function classifySentiment(text) {
  const lowercase = text.toLowerCase();
  
  const sadWords = ['sad', 'hurt', 'pain', 'cry', 'cried', 'broken', 'miss', 'lost', 'tears', 'alone', 'sorry', 'regret', 'shadow'];
  const loveWords = ['love', 'heart', 'adore', 'smile', 'beautiful', 'warm', 'laugh', 'kiss', 'crush', 'darling', 'sweet'];
  const happyWords = ['happy', 'glad', 'joy', 'excited', 'peace', 'wonderful', 'sunny', 'cheer', 'celebrate', 'smile', 'laugh'];
  const motivationalWords = ['strong', 'storm', 'breath', 'keep going', 'survive', 'hope', 'encourage', 'future', 'canvas', 'dream', 'believe'];
  
  let score = { sad: 0, love: 0, happy: 0, motivational: 0 };
  
  sadWords.forEach(w => { if (lowercase.includes(w)) score.sad++; });
  loveWords.forEach(w => { if (lowercase.includes(w)) score.love++; });
  happyWords.forEach(w => { if (lowercase.includes(w)) score.happy++; });
  motivationalWords.forEach(w => { if (lowercase.includes(w)) score.motivational++; });
  
  let maxCat = 'motivational';
  let maxScore = -1;
  
  for (const cat in score) {
    if (score[cat] > maxScore) {
      maxScore = score[cat];
      maxCat = cat;
    }
  }
  
  if (maxScore === 0) {
    const cats = ['sad', 'love', 'happy', 'motivational'];
    maxCat = cats[Math.floor(Math.random() * cats.length)];
  }
  
  return maxCat;
}

// ----------------------------------------------------
// DOM ELEMENTS
// ----------------------------------------------------
const elements = {
  ambientToggle: document.getElementById('ambient-toggle'),
  ambientToggleText: document.getElementById('ambient-toggle-text'),
  loginTriggerBtn: document.getElementById('login-trigger-btn'),
  logoutBtn: document.getElementById('logout-btn'),
  userBadge: document.getElementById('user-badge'),
  userDisplayName: document.getElementById('user-display-name'),
  authStatusPanel: document.getElementById('auth-status-panel'),
  
  letterForm: document.getElementById('letter-form'),
  letterBody: document.getElementById('letter-body'),
  letterAuthor: document.getElementById('letter-author'),
  wordCount: document.getElementById('word-count'),
  submitBtn: document.getElementById('submit-btn'),
  
  lettersFeed: document.getElementById('letters-feed'),
  tabAll: document.getElementById('tab-all'),
  tabMine: document.getElementById('tab-mine'),
  
  authModal: document.getElementById('auth-modal'),
  authForm: document.getElementById('auth-form'),
  authIdentifier: document.getElementById('auth-identifier'),
  authCancelBtn: document.getElementById('auth-cancel-btn'),
  
  toastContainer: document.getElementById('toast-container'),
  candleCountEl: document.getElementById('candle-count')
};

// ----------------------------------------------------
// ----------------------------------------------------
// AUDIO ENGINE (Generative Minecraft C418-style Synthesizer)
// ----------------------------------------------------
let audioCtx = null;
let c418ChordTimer = null;
let c418MelodyTimer = null;
let activeChordOscillators = [];
let padGainNode = null;

// Sweden Chord progression: G - D - Em - C
const SWEDEN_CHORDS = [
  [97.99, 146.83, 196.00, 293.66], // G3, D4, G4, D5 (G Major open)
  [73.42, 146.83, 220.00, 293.66], // D3, D4, A4, D5 (D Major open)
  [82.41, 146.83, 196.00, 329.63], // E3, D4, G4, E5 (E Minor 7)
  [130.81, 196.00, 261.63, 329.63] // C3, G4, C5, E5 (C Major open)
];

// G Major Pentatonic scale notes for melody
const MELODY_PITCHES = [
  293.66, 329.63, 392.00, 440.00, 493.88, // D5, E5, G5, A5, B5
  587.33, 659.25, 783.99, 880.00, 987.77  // D6, E6, G6, A6, B6
];

function initAudio() {
  if (STATE.audioInitialized) return;
  
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContextClass();
    STATE.audioInitialized = true;
  } catch (e) {
    console.warn("Web Audio API not supported.", e);
  }
}

/**
 * Start C418 Generative Synth (Sweden-style warm pads & slow piano notes)
 */
function startC418Synth() {
  if (!audioCtx) return;
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  
  // Create master gain for pads
  padGainNode = audioCtx.createGain();
  padGainNode.gain.setValueAtTime(0.09, audioCtx.currentTime); // Louder default pad
  padGainNode.connect(audioCtx.destination);
  
  let chordIndex = 0;
  
  // Play warm background pad chords
  function playNextPadChord() {
    if (!STATE.isPlayingAmbient) return;
    
    const now = audioCtx.currentTime;
    const notes = SWEDEN_CHORDS[chordIndex];
    
    // Stop and release active oscillators
    activeChordOscillators.forEach(oscData => {
      try {
        oscData.gainNode.gain.setValueAtTime(oscData.gainNode.gain.value, now);
        oscData.gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 3.5);
        oscData.osc.stop(now + 3.8);
      } catch(e){}
    });
    activeChordOscillators = [];
    
    // Start new chord oscillators
    notes.forEach((freq, idx) => {
      const osc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      const filter = audioCtx.createBiquadFilter();
      
      osc.type = (idx === 0) ? 'sine' : 'triangle'; 
      osc.frequency.setValueAtTime(freq, now);
      
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(260, now);
      
      gainNode.gain.setValueAtTime(0, now);
      gainNode.gain.linearRampToValueAtTime(0.022, now + 3.0 + Math.random());
      
      osc.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(padGainNode);
      
      osc.start(now);
      activeChordOscillators.push({ osc, gainNode });
    });
    
    chordIndex = (chordIndex + 1) % SWEDEN_CHORDS.length;
    c418ChordTimer = setTimeout(playNextPadChord, 9000);
  }
  
  // Play random slow piano melody notes
  function playNextMelodyNote() {
    if (!STATE.isPlayingAmbient) return;
    
    const now = audioCtx.currentTime;
    const pitch = MELODY_PITCHES[Math.floor(Math.random() * MELODY_PITCHES.length)];
    
    const oscFundamental = audioCtx.createOscillator();
    const oscHarmonic1 = audioCtx.createOscillator();
    const mainGain = audioCtx.createGain();
    const filter = audioCtx.createBiquadFilter();
    
    oscFundamental.type = 'sine';
    oscFundamental.frequency.setValueAtTime(pitch, now);
    
    oscHarmonic1.type = 'sine';
    oscHarmonic1.frequency.setValueAtTime(pitch * 2, now); // Second harmonic
    
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(700, now);
    filter.Q.setValueAtTime(1.0, now);
    
    mainGain.gain.setValueAtTime(0, now);
    mainGain.gain.linearRampToValueAtTime(0.05, now + 0.005); // Fast attack
    mainGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.2 + Math.random() * 1.8); // Slow decay
    
    oscFundamental.connect(filter);
    oscHarmonic1.connect(filter);
    filter.connect(mainGain);
    mainGain.connect(audioCtx.destination);
    
    oscFundamental.start(now);
    oscHarmonic1.start(now);
    
    const decayDuration = 4.0;
    oscFundamental.stop(now + decayDuration);
    oscHarmonic1.stop(now + decayDuration);
    
    // Random delay between notes (2.2 to 5.5 seconds)
    const nextDelay = 2200 + Math.random() * 3300;
    c418MelodyTimer = setTimeout(playNextMelodyNote, nextDelay);
  }
  
  playNextPadChord();
  playNextMelodyNote();
}

function stopC418Synth() {
  if (c418ChordTimer) clearTimeout(c418ChordTimer);
  if (c418MelodyTimer) clearTimeout(c418MelodyTimer);
  c418ChordTimer = null;
  c418MelodyTimer = null;
  
  const now = audioCtx ? audioCtx.currentTime : 0;
  activeChordOscillators.forEach(oscData => {
    try {
      oscData.gainNode.gain.setValueAtTime(oscData.gainNode.gain.value, now);
      oscData.gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.8);
      oscData.osc.stop(now + 1.0);
    } catch(e){}
  });
  activeChordOscillators = [];
  
  if (padGainNode) {
    try { padGainNode.disconnect(); } catch(e){}
    padGainNode = null;
  }
}

/**
 * Synthesize satisfying physical wax stamping sound (metal thud + sizzle)
 */
function playStampSound() {
  initAudio();
  if (!audioCtx) return;
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  
  const now = audioCtx.currentTime;
  
  // 1. Metal press thud
  const thud = audioCtx.createOscillator();
  const thudGain = audioCtx.createGain();
  thud.type = 'sine';
  thud.frequency.setValueAtTime(80, now);
  thud.frequency.exponentialRampToValueAtTime(25, now + 0.18);
  
  thudGain.gain.setValueAtTime(0.35, now);
  thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
  
  thud.connect(thudGain);
  thudGain.connect(audioCtx.destination);
  thud.start(now);
  thud.stop(now + 0.2);
  
  // 2. Hot wax stamp sizzle (highpassed noise)
  const bufferSize = audioCtx.sampleRate * 0.22;
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  
  const sizzle = audioCtx.createBufferSource();
  sizzle.buffer = buffer;
  
  const filter = audioCtx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.setValueAtTime(5500, now);
  
  const sizzleGain = audioCtx.createGain();
  sizzleGain.gain.setValueAtTime(0.03, now);
  sizzleGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
  
  sizzle.connect(filter);
  filter.connect(sizzleGain);
  sizzleGain.connect(audioCtx.destination);
  
  sizzle.start(now);
  sizzle.stop(now + 0.24);
}

/**
 * Synthesize latch lock click sound
 */
function playChestLockSound() {
  initAudio();
  if (!audioCtx) return;
  
  const now = audioCtx.currentTime;
  
  // Latch click 1
  const osc1 = audioCtx.createOscillator();
  const gain1 = audioCtx.createGain();
  osc1.type = 'triangle';
  osc1.frequency.setValueAtTime(320, now);
  gain1.gain.setValueAtTime(0.12, now);
  gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
  osc1.connect(gain1);
  gain1.connect(audioCtx.destination);
  osc1.start(now);
  osc1.stop(now + 0.04);
  
  // Latch click 2
  const delay = 0.08;
  const osc2 = audioCtx.createOscillator();
  const gain2 = audioCtx.createGain();
  osc2.type = 'sine';
  osc2.frequency.setValueAtTime(140, now + delay);
  gain2.gain.setValueAtTime(0.2, now + delay);
  gain2.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.06);
  osc2.connect(gain2);
  gain2.connect(audioCtx.destination);
  osc2.start(now + delay);
  osc2.stop(now + delay + 0.07);
}

/**
 * Soft paper crumple synthesized sweep on submit
 */
function playPaperCrumple() {
  if (!audioCtx) return;
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }

  const currentTime = audioCtx.currentTime;
  const duration = 0.55;
  const bufferSize = audioCtx.sampleRate * duration;
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  const noise = audioCtx.createBufferSource();
  noise.buffer = buffer;

  const filter = audioCtx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(700, currentTime);
  filter.frequency.exponentialRampToValueAtTime(2000, currentTime + duration);
  filter.Q.value = 2;

  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(0.12, currentTime);
  gain.gain.linearRampToValueAtTime(0.01, currentTime + 0.12);
  gain.gain.linearRampToValueAtTime(0.14, currentTime + 0.2);
  gain.gain.linearRampToValueAtTime(0.02, currentTime + 0.3);
  gain.gain.exponentialRampToValueAtTime(0.001, currentTime + duration);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(audioCtx.destination);

  noise.start(currentTime);
  noise.stop(currentTime + duration);
}

function updateAudioUI() {
  if (STATE.isPlayingAmbient) {
    elements.ambientToggle.classList.add('active-btn');
    elements.ambientToggleText.textContent = 'Silence the Room';
    elements.ambientToggle.querySelector('.seal-icon').textContent = '⏸️';
  } else {
    elements.ambientToggle.classList.remove('active-btn');
    elements.ambientToggleText.textContent = 'Let the Music Play';
    elements.ambientToggle.querySelector('.seal-icon').textContent = '🪶';
  }
}

function toggleAmbientMusic() {
  initAudio();
  
  if (STATE.isPlayingAmbient) {
    STATE.isPlayingAmbient = false;
    stopC418Synth();
    updateAudioUI();
    showToast("The room falls quiet.");
  } else {
    STATE.isPlayingAmbient = true;
    updateAudioUI();
    showToast("Minecraft Sweden-style chords fill the room...");
    startC418Synth();
  }
}

// ----------------------------------------------------
// TOAST SYSTEM
// ----------------------------------------------------
function showToast(message) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `
    <span>${message}</span>
    <button class="btn-text" style="color: var(--parchment-sheet); margin-left: 10px;" aria-label="Close">ok</button>
  `;
  toast.querySelector('button').addEventListener('click', () => toast.remove());
  elements.toastContainer.appendChild(toast);
  setTimeout(() => {
    if (toast.parentElement) toast.remove();
  }, 4000);
}

// ----------------------------------------------------
// FLOATING DUST PARTICLES (Atmosphere detail)
// ----------------------------------------------------
function initDustParticles() {
  const container = document.getElementById('dust-particles');
  if (!container) return;

  const particleCount = 25;
  for (let i = 0; i < particleCount; i++) {
    const particle = document.createElement('div');
    particle.className = 'dust-particle';
    particle.style.left = `${Math.random() * 100}vw`;
    particle.style.bottom = `${-5 - Math.random() * 5}vh`;
    
    const size = 1.2 + Math.random() * 1.8; // 1.2px - 3px
    particle.style.width = `${size}px`;
    particle.style.height = `${size}px`;

    // Drift speed variation
    const duration = 15 + Math.random() * 10;
    particle.style.animationDuration = `${duration}s`;
    particle.style.animationDelay = `${-Math.random() * duration}s`;
    
    container.appendChild(particle);
  }
}

// ----------------------------------------------------
// INK SPLAT CLICK ANIMATION
// ----------------------------------------------------
function handleWaxClick(e) {
  const waxBtn = e.target.closest('.wax-seal-submit-btn') || e.target.closest('.wax-seal-toggle') || e.target.closest('.mood-btn');
  if (waxBtn) {
    createInkSplat(e.clientX + window.scrollX, e.clientY + window.scrollY);
  }
}

function createInkSplat(x, y) {
  const splat = document.createElement('div');
  splat.className = 'ink-splat';
  splat.style.left = `${x}px`;
  splat.style.top = `${y}px`;
  
  const rotation = Math.random() * 360;
  splat.style.transform = `translate(-50%, -50%) rotate(${rotation}deg) scale(0.1)`;

  document.body.appendChild(splat);
  setTimeout(() => splat.remove(), 700);
}

// ----------------------------------------------------
// INK WRITING LIVE ANIMATION
// ----------------------------------------------------
/**
 * Splice letter body text into individual word spans and reveal sequentially
 */
function animateLetterInk(element, text) {
  element.innerHTML = '';
  const paragraphs = text.split('\n');
  let globalWordIndex = 0;

  paragraphs.forEach((paraText) => {
    const paraNode = document.createElement('p');
    paraNode.style.marginBottom = '12px';
    
    const words = paraText.split(' ');
    words.forEach((word) => {
      if (word.trim() === '') return;
      
      const wordSpan = document.createElement('span');
      wordSpan.className = 'ink-word';
      wordSpan.textContent = word + ' ';
      
      // Delay multiplier 45ms per word, capped at 1.4 seconds for reading sanity
      const delay = Math.min(globalWordIndex * 40, 1400);
      wordSpan.style.animationDelay = `${delay}ms`;
      
      paraNode.appendChild(wordSpan);
      globalWordIndex++;
    });

    element.appendChild(paraNode);
  });
}

// ----------------------------------------------------
// DATABASE & STORAGE ENGINE
// ----------------------------------------------------
function loadLocalData() {
  // Load letters (only real letters are saved in LocalStorage)
  const storedLetters = localStorage.getItem('unsent_vault_letters');
  let realLetters = [];
  if (storedLetters) {
    try {
      const parsed = JSON.parse(storedLetters);
      if (Array.isArray(parsed)) {
        realLetters = parsed.filter(l => {
          if (!l || !l.id) return false;
          const isOldSeed = l.id.startsWith('vault-100');
          return !isOldSeed && !l.isSeed;
        });
      }
    } catch (e) {
      console.warn("Failed to parse stored letters, resetting list.", e);
      realLetters = [];
    }
  } else {
    realLetters = [];
    localStorage.setItem('unsent_vault_letters', JSON.stringify(realLetters));
  }

  // Pad the feed up to 100 letters using seed data
  const seedCount = Math.max(0, 100 - realLetters.length);
  const seeds = generateSeedLetters(seedCount);
  STATE.letters = [...realLetters, ...seeds];

  // Load liked letters
  const storedLikes = localStorage.getItem('unsent_vault_likes');
  if (storedLikes) {
    try {
      const parsed = JSON.parse(storedLikes);
      STATE.likedLetters = Array.isArray(parsed) ? parsed.filter(id => typeof id === 'string') : [];
    } catch (e) {
      STATE.likedLetters = [];
    }
  } else {
    STATE.likedLetters = [];
    localStorage.setItem('unsent_vault_likes', JSON.stringify(STATE.likedLetters));
  }

  // Load reported IDs
  const storedReported = localStorage.getItem('unsent_vault_reported');
  if (storedReported) {
    try {
      const parsed = JSON.parse(storedReported);
      STATE.reportedLetters = Array.isArray(parsed) ? parsed.filter(id => typeof id === 'string') : [];
    } catch (e) {
      STATE.reportedLetters = [];
    }
  }

  // Load candle count
  const storedCandles = localStorage.getItem('unsent_vault_candles');
  if (storedCandles) {
    STATE.candleCount = parseInt(storedCandles, 10) || (243 + realLetters.length);
  } else {
    STATE.candleCount = 243 + realLetters.length;
    localStorage.setItem('unsent_vault_candles', STATE.candleCount);
  }

  // Load user
  const storedUser = localStorage.getItem('unsent_vault_user');
  if (storedUser) {
    try {
      STATE.currentUser = JSON.parse(storedUser);
    } catch (e) {
      STATE.currentUser = null;
    }
  }
}

function saveLettersToStorage() {
  // Save only real letters, excluding the dynamically padded seed letters
  const realLetters = STATE.letters.filter(l => !l.isSeed);
  localStorage.setItem('unsent_vault_letters', JSON.stringify(realLetters));
}

function saveReportsToStorage() {
  localStorage.setItem('unsent_vault_reported', JSON.stringify(STATE.reportedLetters));
}

function saveCandlesToStorage() {
  localStorage.setItem('unsent_vault_candles', STATE.candleCount);
}

// ----------------------------------------------------
// FEED RENDERING
// ----------------------------------------------------
// ----------------------------------------------------
// FEED RENDERING (Paginated & Lazy Reveal)
// ----------------------------------------------------
let lazyTypewriterObserver = null;
let feedSentinelObserver = null;

function setupLazyTypewriter() {
  lazyTypewriterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        if (el._letterBody && !el.classList.contains('ink-revealed')) {
          el.classList.add('ink-revealed');
          animateLetterInk(el, el._letterBody);
        }
        // Once animated, stop observing this element
        lazyTypewriterObserver.unobserve(el);
      }
    });
  }, {
    rootMargin: '100px' // Start typewriter animation when 100px from viewport
  });
}

function setupFeedSentinel() {
  let sentinel = document.getElementById('feed-sentinel');
  if (!sentinel) {
    sentinel = document.createElement('div');
    sentinel.id = 'feed-sentinel';
    sentinel.className = 'feed-sentinel';
    sentinel.innerHTML = `
      <div class="sentinel-loader">
        <span class="candle-flame-mini">🕯</span> Uncovering more memories...
      </div>
    `;
    elements.lettersFeed.appendChild(sentinel);
  }
  
  if (feedSentinelObserver) {
    feedSentinelObserver.disconnect();
  }
  
  feedSentinelObserver = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
      STATE.renderedCount += STATE.lettersPerPage;
      renderFeed(false); // Append next batch without clearing
    }
  }, {
    rootMargin: '200px' // Trigger loading slightly before it's fully visible
  });
  
  feedSentinelObserver.observe(sentinel);
}

function renderFeed(clear = true) {
  // If clear is true, we clear the feed and reset pagination
  if (clear) {
    elements.lettersFeed.innerHTML = '';
    STATE.renderedCount = STATE.lettersPerPage;
  }

  // Remove existing sentinel if present
  const existingSentinel = document.getElementById('feed-sentinel');
  if (existingSentinel) {
    existingSentinel.remove();
  }

  // Filter out reported
  let visible = STATE.letters.filter(l => !STATE.reportedLetters.includes(l.id));

  // Tab filter
  if (STATE.activeTab === 'mine' && STATE.currentUser) {
    visible = visible.filter(l => l.userId === STATE.currentUser.username);
  }

  // Update Candle Counter
  elements.candleCountEl.textContent = STATE.candleCount;

  if (visible.length === 0) {
    elements.lettersFeed.innerHTML = ''; // Ensure cleared
    const emptyMsg = document.createElement('div');
    emptyMsg.className = 'feed-empty';
    emptyMsg.textContent = STATE.activeTab === 'mine'
      ? "Your envelope chest is currently empty."
      : "The vault remains sealed. Share your thoughts to light a candle.";
    elements.lettersFeed.appendChild(emptyMsg);
    return;
  }

  visible.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const totalVisibleCount = visible.length;
  const paginatedLetters = visible.slice(0, STATE.renderedCount);

  // Initialize lazy typewriter observer if not already done
  if (!lazyTypewriterObserver) {
    setupLazyTypewriter();
  }

  paginatedLetters.forEach((letter) => {
    // Check if card is already rendered
    let item = elements.lettersFeed.querySelector(`.letter-item[data-id="${letter.id}"]`);
    if (item) {
      return; // Already in the DOM
    }

    item = document.createElement('article');
    item.className = 'letter-item';
    item.setAttribute('data-id', letter.id);

    const authorDisplay = letter.author.trim() === '' ? 'anonymous' : letter.author;
    const dateFormatted = new Date(letter.createdAt).toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });

    const isLiked = STATE.likedLetters.includes(letter.id);
    const likeClass = isLiked ? 'btn-like liked' : 'btn-like';
    const heartIcon = isLiked ? '❤️' : '🤍';

    item.innerHTML = `
      <div class="letter-content"></div>
      <div class="letter-meta">
        <span>Sealed ${dateFormatted}</span>
        <div class="letter-actions">
          <span class="letter-author">— ${escapeHTML(authorDisplay)}</span>
          <button class="${likeClass}" data-id="${letter.id}" title="Like this letter">
            <span class="heart-icon">${heartIcon}</span>
            <span class="like-count">${letter.likes || 0}</span>
          </button>
          <button class="btn-report">Report</button>
        </div>
      </div>
    `;

    // Store letter text on the container node and observe it for entering viewport
    const contentContainer = item.querySelector('.letter-content');
    contentContainer._letterBody = letter.body;
    lazyTypewriterObserver.observe(contentContainer);

    // Setup action listeners
    item.querySelector('.btn-report').addEventListener('click', () => handleReport(letter.id));
    item.querySelector('.btn-like').addEventListener('click', (e) => handleLikeClick(e, letter.id));

    elements.lettersFeed.appendChild(item);
  });

  // Setup infinite scroll sentinel if there are more letters to load
  if (totalVisibleCount > STATE.renderedCount) {
    setupFeedSentinel();
  }
}

function escapeHTML(str) {
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}

/**
 * Handle Like button click event
 */
function handleLikeClick(e, id) {
  const btn = e.currentTarget;
  const isLiked = STATE.likedLetters.includes(id);
  const letter = STATE.letters.find(l => l.id === id);
  if (!letter) return;
  
  if (isLiked) {
    // Unlike
    STATE.likedLetters = STATE.likedLetters.filter(lid => lid !== id);
    letter.likes = Math.max(0, (letter.likes || 0) - 1);
    btn.classList.remove('liked');
    btn.querySelector('.heart-icon').textContent = '🤍';
    btn.querySelector('.like-count').textContent = letter.likes;
  } else {
    // Like
    STATE.likedLetters.push(id);
    letter.likes = (letter.likes || 0) + 1;
    btn.classList.add('liked');
    btn.querySelector('.heart-icon').textContent = '❤️';
    btn.querySelector('.like-count').textContent = letter.likes;
  }
  
  localStorage.setItem('unsent_vault_likes', JSON.stringify(STATE.likedLetters));
  saveLettersToStorage();
  dbUpdateLikes(id, letter.likes);
}

// ----------------------------------------------------
// EVENT ACTIONS
// ----------------------------------------------------
async function handleFormSubmit(e) {
  e.preventDefault();

  const bodyText = elements.letterBody.value.trim();
  const authorName = elements.letterAuthor.value.trim();
  
  if (!bodyText) return;

  const submitBtn = elements.submitBtn;
  submitBtn.disabled = true;
  
  const scrollContainer = document.getElementById('writing-scroll');
  const stampTool = document.getElementById('stamp-tool');
  const vaultChest = document.getElementById('vault-chest');

  // Step 1: Active Stamp Animation Sequence
  if (stampTool && scrollContainer) {
    stampTool.classList.add('active-stamp', 'stamping');
    playStampSound();
    
    // Create wax seal impression splash visually at the stamp location
    setTimeout(() => {
      const rect = submitBtn.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;
      createInkSplat(x, y);
    }, 300);

    // Wait for stamping sequence to complete (800ms)
    await new Promise(resolve => setTimeout(resolve, 850));
    stampTool.classList.remove('stamping', 'active-stamp');
  }

  // Create new letter object
  const category = classifySentiment(bodyText);
  const newLetter = {
    id: 'vault-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
    body: bodyText,
    author: authorName || 'stranger',
    category: category,
    likes: 0,
    createdAt: new Date().toISOString(),
    userId: STATE.currentUser ? STATE.currentUser.username : null
  };

  // Step 2: Roll Up Animation
  if (scrollContainer) {
    scrollContainer.classList.add('rolling-up');
  }
  playPaperCrumple();
  await new Promise(resolve => setTimeout(resolve, 600));

  // Step 3: Fly To Chest Animation
  if (scrollContainer && vaultChest) {
    const chestRect = vaultChest.getBoundingClientRect();
    const scrollRect = scrollContainer.getBoundingClientRect();
    
    const dx = (chestRect.left + chestRect.width / 2) - (scrollRect.left + scrollRect.width / 2);
    const dy = (chestRect.top + chestRect.height / 2) - (scrollRect.top + scrollRect.height / 2);
    
    scrollContainer.style.setProperty('--fly-x', `${dx}px`);
    scrollContainer.style.setProperty('--fly-y', `${dy}px`);
    scrollContainer.classList.add('flying-to-chest');
  }
  
  await new Promise(resolve => setTimeout(resolve, 800));

  // Step 4: Chest Jiggle and Latch Sound
  if (vaultChest) {
    vaultChest.classList.add('jiggle');
  }
  playChestLockSound();
  await new Promise(resolve => setTimeout(resolve, 600));
  if (vaultChest) {
    vaultChest.classList.remove('jiggle');
  }

  try {
    // Save to Database
    await dbPostLetter(newLetter);

    // Filter out existing seeds, add the new real letter, and re-pad with seed data up to 100
    const realLetters = STATE.letters.filter(l => !l.isSeed);
    realLetters.unshift(newLetter);
    
    const seedCount = Math.max(0, 100 - realLetters.length);
    const seeds = generateSeedLetters(seedCount);
    STATE.letters = [...realLetters, ...seeds];

    saveLettersToStorage();

    // Increment lit candles
    STATE.candleCount += 1;
    saveCandlesToStorage();

    // Reset writing desk scroll views and text area
    elements.letterBody.value = '';
    elements.letterAuthor.value = 'stranger'; // Default signature key
    elements.wordCount.textContent = '0 / 2000 characters';
    
    // Clear animation classes
    if (scrollContainer) {
      scrollContainer.classList.remove('rolling-up', 'flying-to-chest');
      scrollContainer.style.removeProperty('--fly-x');
      scrollContainer.style.removeProperty('--fly-y');
    }
    
    submitBtn.disabled = false;
    
    // Navigate automatically to the public messages page via hash change
    window.location.hash = '#/the-void';
    showToast("Your letter was sealed and locked into the vault.");

  } catch(err) {
    console.error(err);
    // Reset on error
    if (scrollContainer) {
      scrollContainer.classList.remove('rolling-up', 'flying-to-chest');
      scrollContainer.style.removeProperty('--fly-x');
      scrollContainer.style.removeProperty('--fly-y');
    }
    submitBtn.disabled = false;
    showToast("The vault lock jammed. Please try again.");
  }
}

async function handleReport(id) {
  const item = document.querySelector(`.letter-item[data-id="${id}"]`);
  if (item) item.classList.add('fading-out');

  try {
    await dbReportLetter(id);
    STATE.reportedLetters.push(id);
    saveReportsToStorage();
    
    setTimeout(() => {
      renderFeed();
      showToast("Letter flagged for archive review.");
    }, 400);
  } catch (err) {
    if (item) item.classList.remove('fading-out');
    showToast("Failed to flag letter.");
  }
}

async function handleAuth(e) {
  e.preventDefault();
  const name = elements.authIdentifier.value.trim();
  if (name.length < 3) return;

  try {
    const user = await dbLoginUser(name);
    STATE.currentUser = user;
    localStorage.setItem('unsent_vault_user', JSON.stringify(STATE.currentUser));
    
    updateAuthUI();
    closeAuthModal();
    showToast(`Your private desk is now open, ${name}.`);
    renderFeed();
  } catch (e) {
    showToast("Authentication failed.");
  }
}

function handleLogout() {
  STATE.currentUser = null;
  localStorage.removeItem('unsent_vault_user');
  STATE.activeTab = 'all';
  updateAuthUI();
  renderFeed();
  showToast("Private desk locked.");
}

function updateAuthUI() {
  if (STATE.currentUser) {
    elements.loginTriggerBtn.classList.add('hidden');
    elements.userBadge.classList.remove('hidden');
    elements.userDisplayName.textContent = STATE.currentUser.username;
    elements.tabMine.classList.remove('hidden');
  } else {
    elements.loginTriggerBtn.classList.remove('hidden');
    elements.userBadge.classList.add('hidden');
    elements.tabMine.classList.add('hidden');
    elements.tabMine.classList.remove('active');
    elements.tabAll.classList.add('active');
  }
}

function openAuthModal() {
  elements.authModal.classList.remove('hidden');
  elements.authModal.setAttribute('aria-hidden', 'false');
  elements.authIdentifier.focus();
}

function closeAuthModal() {
  elements.authModal.classList.add('hidden');
  elements.authModal.setAttribute('aria-hidden', 'true');
  elements.authIdentifier.value = '';
}

// ----------------------------------------------------
// SIMULATED REAL-TIME LIT CANDLES POLLING
// ----------------------------------------------------
function startRealtimeCandlesSimulation() {
  // Randomly increments total candles lit every 30-60 seconds
  // Simulating active anonymous visitors writing to the vault
  function runCycle() {
    const delay = (30 + Math.random() * 30) * 1000;
    setTimeout(() => {
      STATE.candleCount += 1;
      saveCandlesToStorage();
      elements.candleCountEl.textContent = STATE.candleCount;
      showToast("🕯 Another candle has been lit in the vault.");
      runCycle();
    }, delay);
  }
  runCycle();
}

// ----------------------------------------------------
// IMMERSIVE ROUTER (History API Slugs)
// ----------------------------------------------------
function navigateTo(route, push = true) {
  // route can be 'write', 'the-void', 'my-letters'
  
  // Deactivate all views
  document.querySelectorAll('.workspace-view').forEach(view => {
    view.classList.remove('active');
  });
  
  document.querySelectorAll('.nav-seal').forEach(nav => {
    nav.classList.remove('active');
    nav.setAttribute('aria-selected', 'false');
  });

  if (route === 'write') {
    const viewWrite = document.getElementById('view-write');
    const navWrite = document.getElementById('nav-write');
    if (viewWrite) viewWrite.classList.add('active');
    if (navWrite) {
      navWrite.classList.add('active');
      navWrite.setAttribute('aria-selected', 'true');
    }
  } else {
    const viewRead = document.getElementById('view-read');
    const navRead = document.getElementById('nav-read');
    if (viewRead) viewRead.classList.add('active');
    if (navRead) {
      navRead.classList.add('active');
      navRead.setAttribute('aria-selected', 'true');
    }

    if (route === 'my-letters' && STATE.currentUser) {
      STATE.activeTab = 'mine';
      elements.tabMine.classList.add('active');
      elements.tabAll.classList.remove('active');
    } else {
      STATE.activeTab = 'all';
      elements.tabAll.classList.add('active');
      elements.tabMine.classList.remove('active');
    }
    renderFeed();
  }

  if (push) {
    const hash = route === 'write' ? '#/write' : (route === 'my-letters' ? '#/my-letters' : '#/the-void');
    window.location.hash = hash;
  }
}

// Browser Back/Forward hashchange router
function handleHashRoute() {
  const hash = window.location.hash;
  let route = 'the-void'; // Default is the-void
  if (hash === '#/write') {
    route = 'write';
  } else if (hash === '#/my-letters') {
    route = 'my-letters';
  }
  navigateTo(route, false);
}

window.addEventListener('hashchange', handleHashRoute);

// ----------------------------------------------------
// SETUP INTERACTION LISTENERS & BOOTSTRAP
// ----------------------------------------------------
elements.ambientToggle.addEventListener('click', toggleAmbientMusic);

elements.letterBody.addEventListener('keydown', () => {
  initAudio();
});

elements.letterBody.addEventListener('input', () => {
  elements.wordCount.textContent = `${elements.letterBody.value.length} / 2000 characters`;
});

elements.letterForm.addEventListener('submit', handleFormSubmit);

elements.tabAll.addEventListener('click', () => {
  navigateTo('the-void');
});

elements.tabMine.addEventListener('click', () => {
  if (STATE.currentUser) {
    navigateTo('my-letters');
  } else {
    showToast("Please join the Vault desk first.");
  }
});

elements.loginTriggerBtn.addEventListener('click', openAuthModal);
elements.authCancelBtn.addEventListener('click', closeAuthModal);
elements.authForm.addEventListener('submit', handleAuth);
elements.logoutBtn.addEventListener('click', handleLogout);

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !elements.authModal.classList.contains('hidden')) {
    closeAuthModal();
  }
});

// Setup click delegator for wax seal splats
document.addEventListener('click', handleWaxClick);

// Autoplay unmute-on-first-interaction policy bypass
function setupAutoplayUnmute() {
  const unmuteFirstAction = () => {
    initAudio();
    if (audioCtx && !STATE.isPlayingAmbient) {
      STATE.isPlayingAmbient = true;
      updateAudioUI();
      startC418Synth();
      showToast("Nostalgic Minecraft chords fill the vault...");
    }
    
    // Remove listeners after unmuting once
    INTERACTION_EVENTS.forEach(ev => {
      window.removeEventListener(ev, unmuteFirstAction);
    });
  };

  const INTERACTION_EVENTS = ['click', 'keydown', 'scroll', 'touchstart'];
  INTERACTION_EVENTS.forEach(ev => {
    window.addEventListener(ev, unmuteFirstAction, { once: true });
  });
}

// Dom Boot
window.addEventListener('DOMContentLoaded', async () => {
  loadLocalData();
  initDustParticles();
  setupAutoplayUnmute();
  startRealtimeCandlesSimulation();

  // Route parser on page load (Hash-based)
  if (!window.location.hash) {
    window.location.hash = '#/the-void';
  } else {
    handleHashRoute();
  }

  // Tab bindings for Writing Desk vs Archive (updates hash)
  const navWrite = document.getElementById('nav-write');
  const navRead = document.getElementById('nav-read');
  if (navWrite) {
    navWrite.addEventListener('click', () => { window.location.hash = '#/write'; });
  }
  if (navRead) {
    navRead.addEventListener('click', () => { window.location.hash = '#/the-void'; });
  }

  // Entrance Gateway Event (Enables unmuted autoplay Sweden synth)
  const enterBtn = document.getElementById('enter-vault-btn');
  const gate = document.getElementById('entrance-gate');
  if (enterBtn && gate) {
    enterBtn.addEventListener('click', () => {
      initAudio();
      
      STATE.isPlayingAmbient = true;
      updateAudioUI();
      startC418Synth();
      showToast("Nostalgic Minecraft chords fill the vault...");

      gate.classList.add('fade-out');
      setTimeout(() => {
        gate.remove();
      }, 1200);
    });
  }

  // Stranger name default and clear-on-focus overrides
  const authorInput = elements.letterAuthor;
  if (authorInput) {
    if (authorInput.value.trim() === '' || authorInput.value === 'anonymous') {
      authorInput.value = 'stranger';
    }

    authorInput.addEventListener('focus', function() {
      if (this.value === 'stranger' || this.value === 'anonymous') {
        this.value = '';
      }
    });

    authorInput.addEventListener('blur', function() {
      if (this.value.trim() === '') {
        this.value = 'stranger';
      }
    });
  }

  try {
    const live = await dbGetLetters();
    if (live !== null) {
      const seedCount = Math.max(0, 100 - live.length);
      const seeds = generateSeedLetters(seedCount);
      STATE.letters = [...live, ...seeds];
      saveLettersToStorage();
    }
  } catch (e) {}

  updateAuthUI();
  renderFeed();
});

// ----------------------------------------------------
// DATABASE INTEGRATION (Supabase Backend)
// ----------------------------------------------------
const SUPABASE_URL = 'YOUR_SUPABASE_URL';
const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY';

let supabaseClient = null;
if (typeof window.supabase !== 'undefined' && SUPABASE_URL !== 'YOUR_SUPABASE_URL' && SUPABASE_ANON_KEY !== 'YOUR_SUPABASE_ANON_KEY') {
  try {
    supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    console.log("Supabase client initialized successfully.");
  } catch (e) {
    console.error("Failed to initialize Supabase client:", e);
  }
}

async function dbGetLetters() {
  if (!supabaseClient) {
    console.log("DB: Supabase not configured. Using LocalStorage fallback.");
    return null;
  }
  
  console.log("DB: Fetching from live Supabase letters table...");
  try {
    const { data, error } = await supabaseClient
      .from('vault_letters')
      .select('*')
      .eq('isReported', false)
      .order('createdAt', { ascending: false });
      
    if (error) {
      console.error("Supabase select error:", error);
      return null;
    }
    return data;
  } catch (e) {
    console.error("Supabase select exception:", e);
    return null;
  }
}

async function dbPostLetter(letter) {
  if (!supabaseClient) {
    console.log("DB: Supabase not configured. Saving letter locally.");
    return true;
  }
  
  console.log("DB: Inserting new letter into live Supabase database:", letter);
  try {
    const dbLetter = {
      id: letter.id,
      body: letter.body,
      author: letter.author,
      category: letter.category,
      likes: letter.likes || 0,
      createdAt: letter.createdAt,
      userId: letter.userId,
      isReported: false
    };
    
    const { error } = await supabaseClient
      .from('vault_letters')
      .insert([dbLetter]);
      
    if (error) {
      console.error("Supabase insert error:", error);
      throw error;
    }
    return true;
  } catch (e) {
    console.error("Supabase insert exception:", e);
    throw e;
  }
}

async function dbReportLetter(id) {
  if (!supabaseClient) {
    console.log("DB: Supabase not configured. Flagging letter locally.");
    return true;
  }
  
  console.log("DB: Flagging letter in live Supabase database:", id);
  try {
    const { error } = await supabaseClient
      .from('vault_letters')
      .update({ isReported: true })
      .eq('id', id);
      
    if (error) {
      console.error("Supabase update error:", error);
      throw error;
    }
    return true;
  } catch (e) {
    console.error("Supabase update exception:", e);
    throw e;
  }
}

async function dbUpdateLikes(id, likesCount) {
  if (!supabaseClient) return;
  console.log("DB: Syncing likes count in Supabase:", id, likesCount);
  try {
    await supabaseClient
      .from('vault_letters')
      .update({ likes: likesCount })
      .eq('id', id);
  } catch (e) {
    console.error("Supabase likes update exception:", e);
  }
}

async function dbLoginUser(username) {
  console.log("DB: Authenticating user signature key:", username);
  return { username: username };
}
