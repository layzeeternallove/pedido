/* ============================================================
   PEDIDO DE NAMORO — MAIN.JS
   Interações · Animações · Canvas · Quiz · Celebração
   ============================================================ */

'use strict';

/* ============================================================
   1. CURSOR PERSONALIZADO + RASTRO DE PÉTALAS
   ============================================================ */
const cursor = document.getElementById('custom-cursor');
const trailContainer = document.getElementById('cursor-trail-container');

let lastTrailTime = 0;
const TRAIL_INTERVAL = 60; // ms entre cada pétala do rastro

const PETAL_COLORS = ['#FFB3C1', '#FF4D6D', '#C9184A', '#FFF8F0', '#FFD700'];

document.addEventListener('mousemove', (e) => {
  // Move cursor
  cursor.style.left = e.clientX + 'px';
  cursor.style.top  = e.clientY + 'px';

  // Rastro de pétalas com throttle
  const now = Date.now();
  if (now - lastTrailTime < TRAIL_INTERVAL) return;
  lastTrailTime = now;

  const petal = document.createElement('div');
  petal.classList.add('cursor-petal');
  const size = 6 + Math.random() * 10;
  const color = PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)];
  petal.style.cssText = `
    width: ${size}px;
    height: ${size}px;
    background: ${color};
    left: ${e.clientX - size / 2}px;
    top: ${e.clientY - size / 2}px;
    opacity: 0.85;
    border-radius: ${Math.random() > 0.5 ? '50% 0 50% 0' : '0 50% 0 50%'};
    transform: rotate(${Math.random() * 360}deg);
  `;
  trailContainer.appendChild(petal);

  setTimeout(() => petal.remove(), 600);
});

// Ocultar cursor padrão
document.body.style.cursor = 'none';

/* ============================================================
   2. CANVAS DE PÉTALAS CAINDO (CONTÍNUAS)
   ============================================================ */
const petalCanvas = document.getElementById('petals-canvas');
const pCtx = petalCanvas.getContext('2d');

function resizePetalCanvas() {
  petalCanvas.width  = window.innerWidth;
  petalCanvas.height = window.innerHeight;
}
resizePetalCanvas();
window.addEventListener('resize', resizePetalCanvas);

const PETAL_COUNT = 40;
const petalShapes = ['teardrop', 'oval', 'heart'];

class FallingPetal {
  constructor() { this.reset(true); }

  reset(initial = false) {
    this.x = Math.random() * petalCanvas.width;
    this.y = initial ? Math.random() * petalCanvas.height * -1 : -20;
    this.size = 8 + Math.random() * 16;
    this.speed = 0.6 + Math.random() * 1.4;
    this.wind = (Math.random() - 0.5) * 0.8;
    this.angle = Math.random() * Math.PI * 2;
    this.angleSpeed = (Math.random() - 0.5) * 0.04;
    this.waveAmp = 20 + Math.random() * 30;
    this.waveFreq = 0.01 + Math.random() * 0.015;
    this.waveOffset = Math.random() * Math.PI * 2;
    this.opacity = 0.4 + Math.random() * 0.45;
    const colors = ['#FFB3C1', '#FF4D6D', '#C9184A', '#FFF8F0', '#FFD700', '#D8A7CA'];
    this.color = colors[Math.floor(Math.random() * colors.length)];
    this.shape = petalShapes[Math.floor(Math.random() * petalShapes.length)];
    this.tick = 0;
  }

  update() {
    this.tick++;
    this.y += this.speed;
    this.x += this.wind + Math.sin(this.tick * this.waveFreq + this.waveOffset) * 0.5;
    this.angle += this.angleSpeed;

    if (this.y > petalCanvas.height + 30) this.reset();
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);
    ctx.globalAlpha = this.opacity;
    ctx.fillStyle = this.color;

    ctx.beginPath();
    if (this.shape === 'teardrop') {
      ctx.ellipse(0, 0, this.size * 0.4, this.size * 0.6, 0, 0, Math.PI * 2);
    } else if (this.shape === 'oval') {
      ctx.ellipse(0, 0, this.size * 0.55, this.size * 0.35, 0, 0, Math.PI * 2);
    } else {
      // heart simplificado
      const s = this.size * 0.35;
      ctx.moveTo(0, s * 0.5);
      ctx.bezierCurveTo(-s, -s * 0.2, -s * 1.5, s, 0, s * 1.5);
      ctx.bezierCurveTo(s * 1.5, s, s, -s * 0.2, 0, s * 0.5);
    }
    ctx.fill();
    ctx.restore();
  }
}

const petals = Array.from({ length: PETAL_COUNT }, () => new FallingPetal());

function animatePetals() {
  pCtx.clearRect(0, 0, petalCanvas.width, petalCanvas.height);
  petals.forEach(p => { p.update(); p.draw(pCtx); });
  requestAnimationFrame(animatePetals);
}
animatePetals();

/* ============================================================
   3. TYPEWRITER HELPER
   ============================================================ */
function typewriter(el, text, speed = 60, callback) {
  el.textContent = '';
  let i = 0;
  const interval = setInterval(() => {
    el.textContent += text[i];
    i++;
    if (i >= text.length) {
      clearInterval(interval);
      if (callback) callback();
    }
  }, speed);
}

/* ============================================================
   4. PARALLAX NO SCROLL
   ============================================================ */
const starsLayer = document.getElementById('stars-layer');

window.addEventListener('scroll', () => {
  const scrollY = window.scrollY;
  if (starsLayer) {
    starsLayer.style.transform = `translateY(${scrollY * 0.2}px)`;
  }
});

/* ============================================================
   5. HERO — TYPEWRITER + CTA
   ============================================================ */
const heroSubtitle  = document.getElementById('hero-subtitle');
const btnStart      = document.getElementById('btn-start');
const sectionHero   = document.getElementById('hero');
const sectionHistoria = document.getElementById('historia');

const subtitleText = 'Tem coisas que a gente sente antes de entender.\nEssa é uma delas.';

setTimeout(() => {
  typewriter(heroSubtitle, subtitleText, 55);
}, 1800);

btnStart.addEventListener('click', () => {
  navigateTo(sectionHero, sectionHistoria);
  setTimeout(() => triggerScrollReveals(sectionHistoria), 400);
});

/* ============================================================
   6. NAVEGAÇÃO ENTRE SEÇÕES
   ============================================================ */
function navigateTo(from, to) {
  from.style.opacity = '0';
  from.style.pointerEvents = 'none';
  setTimeout(() => {
    from.classList.add('hidden-section');
    from.classList.remove('active');
    from.style.opacity = '';
    from.style.pointerEvents = '';

    to.classList.remove('hidden-section');
    to.classList.add('active');
    to.style.opacity = '0';
    requestAnimationFrame(() => {
      to.style.transition = 'opacity 0.8s ease';
      to.style.opacity = '1';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }, 400);
}

/* ============================================================
   7. SCROLL REVEAL — INTERSECTION OBSERVER
   ============================================================ */
function triggerScrollReveals(container) {
  const elements = container.querySelectorAll('.reveal-up, .reveal-bloom, .timeline-card');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.classList.add('in-view');
        }, i * 120);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  elements.forEach(el => observer.observe(el));
}

// Observer global para seções visíveis
const globalObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      triggerScrollReveals(entry.target);
    }
  });
}, { threshold: 0.05 });

document.querySelectorAll('.section').forEach(sec => globalObserver.observe(sec));

/* ============================================================
   8. TIMELINE — NAVEGAÇÃO
   ============================================================ */
const timelineTrack = document.getElementById('timeline-track');
const navPrev = document.getElementById('nav-prev');
const navNext = document.getElementById('nav-next');
const btnToQuiz = document.getElementById('btn-to-quiz');
const sectionQuiz = document.getElementById('quiz');

if (navPrev && navNext && timelineTrack) {
  navNext.addEventListener('click', () => {
    timelineTrack.scrollBy({ left: 340, behavior: 'smooth' });
  });
  navPrev.addEventListener('click', () => {
    timelineTrack.scrollBy({ left: -340, behavior: 'smooth' });
  });
}

btnToQuiz?.addEventListener('click', () => {
  navigateTo(sectionHistoria, sectionQuiz);
  setTimeout(() => {
    triggerScrollReveals(sectionQuiz);
    initQuiz();
  }, 500);
});

/* ============================================================
   9. QUIZ INTERATIVO
   ============================================================ */
const quizData = [
  {
    question: 'Qual flor favorita dela representa perfeitamente o amor que sentimos?',
    answer: 'A tulipa vermelha 🌷',
    feedback: 'Exatamente! Assim como ela, a tulipa tem beleza que encanta sem precisar de esforço. Simples e perfeita.'
  },
  {
    question: 'Se eu pudesse resumir nosso primeiro encontro em uma única palavra, seria...',
    answer: 'Inevitável ✨',
    feedback: 'Porque foi assim que se sentiu. Como se o universo tivesse colocado um no caminho do outro sem pedir permissão.'
  },
  {
    question: 'O que eu mais amo em você e que você talvez não perceba tanto?',
    answer: 'O seu jeito de cuidar de tudo 💛',
    feedback: 'Você cuida das pessoas ao redor com uma atenção que poucos têm. E eu noto cada vez que você faz isso.'
  },
  {
    question: 'Se os nossos momentos juntos tivessem uma trilha sonora, qual seria o instrumento principal?',
    answer: 'Piano 🎹',
    feedback: 'Suave nas partes calmas, intenso nas emocionantes. Assim como a gente — com variações, mas sempre harmonioso.'
  },
  {
    question: 'O que eu sei hoje que não sabia antes de você?',
    answer: 'Que o amor pode ser tranquilo e ao mesmo tempo intenso 🌹',
    feedback: 'Com você aprendi que amor de verdade não precisa ser tempestuoso para ser profundo. Pode ser calmo e te mudar por completo.'
  }
];

let currentQuestion = 0;
let quizInitialized = false;

function initQuiz() {
  if (quizInitialized) return;
  quizInitialized = true;

  const container = document.getElementById('quiz-container');
  container.innerHTML = '';

  quizData.forEach((q, index) => {
    const wrapper = document.createElement('div');
    wrapper.className = `quiz-card-wrapper${index === 0 ? ' active' : ''}`;

    wrapper.innerHTML = `
      <div class="quiz-flip-card" id="flip-${index}">
        <div class="card-face card-face-front">
          <span class="quiz-question-num cinzel">Pergunta ${index + 1} de ${quizData.length}</span>
          <p class="quiz-question-text">${q.question}</p>
          <span class="quiz-flip-hint lora">Toque para revelar ↩</span>
        </div>
        <div class="card-face card-face-back">
          <p class="quiz-answer">${q.answer}</p>
          <p class="quiz-feedback">${q.feedback}</p>
        </div>
      </div>
      <div class="quiz-nav-buttons">
        ${index > 0 ? `<button class="btn-quiz-nav" onclick="quizPrev(${index})">← Anterior</button>` : ''}
        ${index < quizData.length - 1
          ? `<button class="btn-quiz-nav primary" onclick="quizNext(${index})">Próxima →</button>`
          : `<button class="btn-quiz-nav primary" onclick="finishQuiz()">Ver resultado 🌸</button>`}
      </div>
    `;

    container.appendChild(wrapper);

    // Flip ao clicar
    const flipCard = wrapper.querySelector('.quiz-flip-card');
    flipCard.addEventListener('click', (e) => {
      if (e.target.closest('.btn-quiz-nav')) return;
      flipCard.classList.toggle('flipped');
      if (flipCard.classList.contains('flipped')) {
        updateStem(index);
        launchPetalsConfetti();
      }
    });
  });
}

window.quizNext = function(index) {
  const wrappers = document.querySelectorAll('.quiz-card-wrapper');
  if (index < quizData.length - 1) {
    wrappers[index].classList.remove('active');
    wrappers[index + 1].classList.add('active');
    currentQuestion = index + 1;
  }
};

window.quizPrev = function(index) {
  const wrappers = document.querySelectorAll('.quiz-card-wrapper');
  if (index > 0) {
    wrappers[index].classList.remove('active');
    wrappers[index - 1].classList.add('active');
    currentQuestion = index - 1;
  }
};

function updateStem(questionIndex) {
  const stemLine   = document.getElementById('stem-line');
  const stemFlower = document.getElementById('stem-flower');
  const progress   = ((questionIndex + 1) / quizData.length) * 100;
  stemLine.style.height   = progress + '%';
  stemFlower.style.bottom = (progress - 8) + '%';
  if (questionIndex === quizData.length - 1) {
    stemFlower.classList.add('bloomed');
  }
}

function launchPetalsConfetti() {
  if (typeof confetti !== 'undefined') {
    confetti({
      particleCount: 30,
      spread: 60,
      origin: { y: 0.6 },
      colors: ['#FF4D6D', '#C9184A', '#FFD700', '#FFB3C1', '#FFF8F0'],
      shapes: ['circle'],
      scalar: 0.9
    });
  }
}

window.finishQuiz = function() {
  const container  = document.getElementById('quiz-container');
  const stemWrap   = document.querySelector('.quiz-stem-progress');
  const resultEl   = document.getElementById('quiz-result');
  const resultTitle = document.getElementById('result-title');
  const resultText  = document.getElementById('result-text');

  container.style.opacity = '0';
  if (stemWrap) stemWrap.style.opacity = '0';

  setTimeout(() => {
    container.style.display = 'none';
    if (stemWrap) stemWrap.style.display = 'none';
    resultEl.classList.remove('hidden');
    resultTitle.textContent = 'Você já sabe de cor o que importa';
    resultText.textContent  = 'Cada resposta é uma prova de que esses momentos existem — não só na minha memória, mas na sua também. E isso significa tudo.';
    triggerScrollReveals(resultEl);
    launchPetalsConfetti();
  }, 500);
};

const btnToBouquet = document.getElementById('btn-to-bouquet');
const sectionBuque  = document.getElementById('buque');

btnToBouquet?.addEventListener('click', () => {
  navigateTo(sectionQuiz, sectionBuque);
  setTimeout(() => {
    triggerScrollReveals(sectionBuque);
    initBouquet();
  }, 500);
});

/* ============================================================
   10. BUQUÊ — FETCH bouquet.svg + TOOLTIPS E INTERAÇÕES
   ============================================================ */
function initBouquet() {
  const wrapper      = document.getElementById('bouquet-wrapper');
  const loadingEl    = document.getElementById('bouquet-loading');
  const tooltipTulip = document.getElementById('tooltip-tulip');
  const tooltipRose  = document.getElementById('tooltip-rose');
  const tooltipLily  = document.getElementById('tooltip-lily');

  // Mapa: quais classes do bouquet.svg correspondem a qual tooltip
  const flowerClassMap = [
    { classes: ['tulip-1', 'tulip-2', 'tulip-3'],           tooltip: tooltipTulip },
    { classes: ['rose-1', 'rose-2', 'rose-3',
                'rose-small-l', 'rose-small-r'],             tooltip: tooltipRose  },
    { classes: ['lily-1', 'lily-2'],                         tooltip: tooltipLily  },
  ];

  fetch('bouquet.svg')
    .then(res => {
      if (!res.ok) throw new Error('bouquet.svg não encontrado');
      return res.text();
    })
    .then(svgText => {
      // Remove o spinner
      loadingEl?.remove();

      // Injeta o SVG inline
      const parser   = new DOMParser();
      const svgDoc   = parser.parseFromString(svgText, 'image/svg+xml');
      const svgEl    = svgDoc.querySelector('svg');

      if (!svgEl) return;

      // Garante que o SVG se adapta ao container
      svgEl.removeAttribute('width');
      svgEl.removeAttribute('height');
      svgEl.style.width  = '100%';
      svgEl.style.height = 'auto';

      wrapper.appendChild(svgEl);

      // Attach interações por grupo de flores
      let activeTooltip = null;

      flowerClassMap.forEach(({ classes, tooltip }) => {
        classes.forEach(cls => {
          const el = svgEl.querySelector('.' + cls);
          if (!el) return;

          el.style.cursor = 'pointer';

          el.addEventListener('mouseenter', () => {
            if (activeTooltip && activeTooltip !== tooltip) {
              activeTooltip.classList.remove('visible');
            }
            tooltip?.classList.add('visible');
            activeTooltip = tooltip;
          });

          el.addEventListener('mouseleave', () => {
            tooltip?.classList.remove('visible');
            if (activeTooltip === tooltip) activeTooltip = null;
          });

          el.addEventListener('click', () => {
            spawnFlowerParticles(el);
          });
        });
      });
    })
    .catch(err => {
      console.warn('Erro ao carregar bouquet.svg:', err);
      // Fallback: esconde o spinner silenciosamente
      if (loadingEl) loadingEl.style.display = 'none';
    });
}

function spawnFlowerParticles(flowerEl) {
  const rect = flowerEl.getBoundingClientRect();
  const cx   = rect.left + rect.width / 2;
  const cy   = rect.top  + rect.height / 2;

  const colors = ['#FFD700', '#FF4D6D', '#FFB3C1', '#FFF8F0'];

  for (let i = 0; i < 16; i++) {
    const p = document.createElement('div');
    const size = 6 + Math.random() * 8;
    const angle = (i / 16) * Math.PI * 2;
    const dist  = 40 + Math.random() * 60;
    const dx = Math.cos(angle) * dist;
    const dy = Math.sin(angle) * dist;
    const color = colors[Math.floor(Math.random() * colors.length)];

    p.style.cssText = `
      position: fixed;
      width: ${size}px; height: ${size}px;
      background: ${color};
      border-radius: 50% 0 50% 0;
      left: ${cx}px; top: ${cy}px;
      pointer-events: none;
      z-index: 9999;
      transition: transform 0.8s ease, opacity 0.8s ease;
      opacity: 0.9;
    `;
    document.body.appendChild(p);

    requestAnimationFrame(() => {
      p.style.transform = `translate(${dx}px, ${dy}px) rotate(${Math.random() * 360}deg) scale(0.3)`;
      p.style.opacity   = '0';
    });

    setTimeout(() => p.remove(), 800);
  }
}

const btnSmell   = document.getElementById('btn-smell');
const btnToPerg  = document.getElementById('btn-to-pergunta');
const sectionPerg = document.getElementById('pergunta');

btnSmell?.addEventListener('click', () => {
  // Explosão de partículas coloridas
  if (typeof confetti !== 'undefined') {
    confetti({
      particleCount: 120,
      spread: 100,
      origin: { y: 0.5 },
      colors: ['#FF4D6D', '#C9184A', '#FFD700', '#FFB3C1', '#FFF8F0', '#2D6A4F', '#40916C'],
      scalar: 1.1
    });
  }
  btnSmell.textContent = '🌸 Que cheiroso! 🌿';
  btnSmell.style.background = 'linear-gradient(135deg, #C9184A, #FFD700)';
  setTimeout(() => {
    btnSmell.innerHTML = '<span>Cheirar o buquê</span> 🌸';
    btnSmell.style.background = '';
  }, 3000);
});

btnToPerg?.addEventListener('click', () => {
  navigateTo(sectionBuque, sectionPerg);
  setTimeout(() => {
    triggerScrollReveals(sectionPerg);
    initPergunta();
  }, 500);
});

/* ============================================================
   11. A GRANDE PERGUNTA — TYPEWRITER + BOTÃO FUGITIVO
   ============================================================ */
const sectionCeleb = document.getElementById('celebracao');
let perguntaStarted = false;

function initPergunta() {
  if (perguntaStarted) return;
  perguntaStarted = true;

  startHeartsRain();

  const declarationEl = document.getElementById('declaration-text');
  const questionEl    = document.getElementById('question-display');
  const answersEl     = document.getElementById('answer-buttons');

  const declarationText = 'Tem dias que eu acordo e a primeira coisa que penso é em você.\nTem noites que eu adormeço com um sorriso sem perceber por quê — e depois lembro.\nÉ que você existe. E isso, sozinho, já muda tudo.';

  answersEl.style.opacity = '0';

  setTimeout(() => {
    typewriter(declarationEl, declarationText, 40, () => {
      setTimeout(() => {
        typewriter(questionEl, 'Você quer ser minha namorada?', 80, () => {
          setTimeout(() => {
            answersEl.style.transition = 'opacity 1s ease';
            answersEl.style.opacity = '1';
            initEscapeButton();
          }, 600);
        });
      }, 800);
    });
  }, 600);
}

function startHeartsRain() {
  const container = document.getElementById('hearts-rain');
  if (!container) return;

  const emojis = ['❤️', '💕', '💖', '💗', '🌹', '✨', '💝'];

  setInterval(() => {
    const heart = document.createElement('div');
    heart.classList.add('heart-drop');
    heart.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    heart.style.left     = Math.random() * 100 + 'vw';
    heart.style.fontSize = (1 + Math.random() * 1.5) + 'rem';
    heart.style.animationDuration = (4 + Math.random() * 6) + 's';
    heart.style.animationDelay    = Math.random() * 2 + 's';
    container.appendChild(heart);
    setTimeout(() => heart.remove(), 10000);
  }, 400);
}

/* Botão que foge do cursor */
function initEscapeButton() {
  const btnMaybe = document.getElementById('btn-maybe');
  if (!btnMaybe) return;

  let escapeCount = 0;
  const MAX_ESCAPES = 5;

  btnMaybe.addEventListener('mouseenter', () => {
    if (escapeCount >= MAX_ESCAPES) {
      btnMaybe.textContent = 'Tá bom, eu sei que é sim... 😄';
      btnMaybe.style.opacity = '0.5';
      btnMaybe.style.cursor = 'not-allowed';
      return;
    }

    escapeCount++;
    const answersEl = document.getElementById('answer-buttons');
    const rect      = answersEl.getBoundingClientRect();
    const btnRect   = btnMaybe.getBoundingClientRect();

    // Calcular nova posição aleatória dentro da seção
    const maxX = rect.width  - btnRect.width;
    const maxY = rect.height - btnRect.height;
    const newX = Math.random() * maxX;
    const newY = Math.random() * maxY;

    btnMaybe.style.position  = 'absolute';
    btnMaybe.style.left      = newX + 'px';
    btnMaybe.style.top       = newY + 'px';
    btnMaybe.style.transition = 'left 0.15s ease, top 0.15s ease';

    answersEl.style.position = 'relative';
    answersEl.style.minHeight = '120px';
  });
}

/* Botão SIM */
const btnYes = document.getElementById('btn-yes');
btnYes?.addEventListener('click', () => {
  navigateTo(sectionPerg, sectionCeleb);
  setTimeout(() => {
    triggerScrollReveals(sectionCeleb);
    initCelebration();
  }, 500);
});

/* ============================================================
   12. CELEBRAÇÃO ÉPICA
   ============================================================ */
function initCelebration() {
  startFireworks();
  startEmojiRain();
  launchMassiveConfetti();
}

/* Fogos de artifício no Canvas */
function startFireworks() {
  const canvas = document.getElementById('fireworks-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;

  class Particle {
    constructor(x, y, color) {
      this.x = x; this.y = y;
      this.color = color;
      const angle = Math.random() * Math.PI * 2;
      const speed = 2 + Math.random() * 5;
      this.vx = Math.cos(angle) * speed;
      this.vy = Math.sin(angle) * speed;
      this.life = 1;
      this.decay = 0.015 + Math.random() * 0.02;
      this.size = 2 + Math.random() * 3;
    }
    update() {
      this.x  += this.vx;
      this.y  += this.vy;
      this.vy += 0.07; // gravidade
      this.vx *= 0.98;
      this.life -= this.decay;
    }
    draw(ctx) {
      ctx.save();
      ctx.globalAlpha = this.life;
      ctx.fillStyle   = this.color;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  const allParticles = [];
  const fwColors = [
    '#FFD700', '#FF4D6D', '#FFF8F0', '#FFB3C1',
    '#C9184A', '#FFE066', '#FF4D6D', '#40916C'
  ];

  function launchFirework() {
    const x = 100 + Math.random() * (canvas.width  - 200);
    const y = 80  + Math.random() * (canvas.height * 0.5);
    const color = fwColors[Math.floor(Math.random() * fwColors.length)];
    for (let i = 0; i < 80; i++) {
      allParticles.push(new Particle(x, y, color));
    }
  }

  let fwInterval = setInterval(launchFirework, 600);
  setTimeout(() => clearInterval(fwInterval), 8000);

  function animateFW() {
    ctx.fillStyle = 'rgba(13, 2, 8, 0.15)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let i = allParticles.length - 1; i >= 0; i--) {
      allParticles[i].update();
      allParticles[i].draw(ctx);
      if (allParticles[i].life <= 0) allParticles.splice(i, 1);
    }
    requestAnimationFrame(animateFW);
  }
  animateFW();
}

function startEmojiRain() {
  const container = document.getElementById('emoji-rain');
  if (!container) return;

  const emojis = ['💕', '🌹', '❤️', '💖', '✨', '🌸', '💝', '⭐', '🌷', '💗'];

  const interval = setInterval(() => {
    const emoji = document.createElement('div');
    emoji.classList.add('emoji-drop');
    emoji.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    emoji.style.left     = Math.random() * 100 + 'vw';
    emoji.style.fontSize = (1.5 + Math.random() * 2) + 'rem';
    emoji.style.animationDuration = (3 + Math.random() * 4) + 's';
    container.appendChild(emoji);
    setTimeout(() => emoji.remove(), 8000);
  }, 200);

  setTimeout(() => clearInterval(interval), 10000);
}

function launchMassiveConfetti() {
  if (typeof confetti === 'undefined') return;

  const duration = 5000;
  const end = Date.now() + duration;

  const frame = () => {
    confetti({
      particleCount: 5,
      angle: 60,
      spread: 55,
      origin: { x: 0 },
      colors: ['#FF4D6D', '#C9184A', '#FFD700', '#FFB3C1', '#FFF8F0']
    });
    confetti({
      particleCount: 5,
      angle: 120,
      spread: 55,
      origin: { x: 1 },
      colors: ['#FF4D6D', '#C9184A', '#FFD700', '#FFB3C1', '#FFF8F0']
    });
    if (Date.now() < end) requestAnimationFrame(frame);
  };
  frame();

  // Explosão central imediata
  setTimeout(() => {
    confetti({
      particleCount: 200,
      spread: 120,
      origin: { y: 0.5 },
      colors: ['#FF4D6D', '#C9184A', '#FFD700', '#FFB3C1', '#FFF8F0', '#40916C']
    });
  }, 500);
}

/* ============================================================
   13. BOTÃO SALVAR (SCREENSHOT VIA PRINT)
   ============================================================ */
const btnSave = document.getElementById('btn-save');
btnSave?.addEventListener('click', () => {
  window.print();
});

/* ============================================================
   14. ANIMAÇÃO DE ENTRADA INICIAL DA HERO
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  const heroContent = document.querySelector('.hero-content');
  if (heroContent) {
    heroContent.querySelectorAll('*').forEach((el, i) => {
      el.style.animationDelay = (i * 0.2) + 's';
    });
  }

  // Seção hero começa ativa
  const hero = document.getElementById('hero');
  hero?.classList.add('active');
});

/* ============================================================
   15. TOUCH SUPPORT — SWIPE TIMELINE
   ============================================================ */
let touchStartX = 0;
timelineTrack?.addEventListener('touchstart', (e) => {
  touchStartX = e.touches[0].clientX;
}, { passive: true });

timelineTrack?.addEventListener('touchend', (e) => {
  const diff = touchStartX - e.changedTouches[0].clientX;
  if (Math.abs(diff) > 50) {
    timelineTrack.scrollBy({ left: diff > 0 ? 340 : -340, behavior: 'smooth' });
  }
}, { passive: true });
