const pontuacaoEl    = document.getElementById('pontuacao');
const progressoEl    = document.getElementById('progresso');
const finalEl        = document.getElementById('final');
const replayBtn      = document.getElementById('replay');
const objetivoEl     = document.getElementById('objetivo');
const musica         = document.getElementById('musica');
const tempoEl        = document.getElementById('tempo');
const comboEl        = document.getElementById('combo');
const errosEl        = document.getElementById('erros');
const recordeEl      = document.getElementById('recorde');
const dificuldadeSelect = document.getElementById('dificuldade');
const pausarBtn      = document.getElementById('pausar');
const mutarBtn       = document.getElementById('mutar');
const reiniciarBtn   = document.getElementById('reiniciar');
const modoPill       = document.getElementById('modo-pill');
const temaBtn        = document.getElementById('tema');
const toastEl        = document.getElementById('toast');
const finalTempoEl   = document.getElementById('final-tempo');
const finalComboEl   = document.getElementById('final-combo');
const finalErrosEl   = document.getElementById('final-erros');
const finalRecordeEl = document.getElementById('final-recorde');
const finalFraseEl   = document.getElementById('final-frase');

// ── Frases surpresa exibidas na tela de vitória ──
const frases = [
  'Se quando eu passei a mão no fogo eu não me queimei... e quando passei a mão na água não me molhei... porque quando eu vi você eu me apaixonei😜 ',
  'voce e a razão do meu sorriso bobo quando meu celular apita, voce é a notificação mais linda que eu poderia receber😳',
];

const MAX_CORACOES = 10;

// ── Configurações por dificuldade ──
const modos = {
  easy:   { nome: 'Calminho', spawn: 900, speed: [5, 7.2],   gold: 0.26, bonus: 0.07, objetivo: 20 },
  normal: { nome: 'Médio',    spawn: 650, speed: [4.2, 6],   gold: 0.18, bonus: 0.09, objetivo: 30 },
  hard:   { nome: 'Insano',   spawn: 520, speed: [3.3, 5],   gold: 0.12, bonus: 0.12, objetivo: 50 },
};

// ── Estado global do jogo ──
const estado = {
  pontos: 0,
  erros: 0,
  streak: 0,
  mult: 1,
  objetivo: modos.normal.objetivo,
  ultimoClique: 0,
  ticker: null,
  chuva: null,
  ativo: true,
  tempoInicio: 0,
  tempoDecorrido: 0,
  modo: 'normal',
  comboMax: 1,
  recorde: Number(localStorage.getItem('recordeMary') || 0),
};

recordeEl.textContent = estado.recorde;
finalRecordeEl.textContent = estado.recorde;

// ── Tema salvo ──
const temaSalvo = localStorage.getItem('temaMary') || 'dark';
aplicarTema(temaSalvo);

// ────────────────────────────── Funções de tema ──────────────────────────────

function aplicarTema(tema) {
  const claro = tema === 'light';
  document.body.classList.toggle('tema-claro', claro);
  temaBtn.textContent = claro ? '🌞 Tema claro' : '🌙 Tema noite';
  localStorage.setItem('temaMary', tema);
}

// ────────────────────────────── Ciclo de jogo ──────────────────────────────

function iniciarJogo() {
  pararIntervalos();
  removerCoracoes();
  estado.pontos = 0;
  estado.erros = 0;
  estado.streak = 0;
  estado.mult = 1;
  estado.comboMax = 1;
  estado.tempoDecorrido = 0;
  estado.tempoInicio = performance.now();
  estado.ativo = true;
  pontuacaoEl.textContent = estado.pontos;
  errosEl.textContent = estado.erros;
  comboEl.textContent = 'x1';
  progressoEl.style.width = '0%';
  finalEl.style.display = 'none';
  atualizarModo();
  atualizarTempo();
  iniciarIntervalos();
}

function atualizarModo() {
  const config = modos[estado.modo];
  estado.objetivo = config.objetivo;
  objetivoEl.textContent = estado.objetivo;
  modoPill.textContent = config.nome;
}

function iniciarIntervalos() {
  agendarProximoHeart();
  iniciarTicker();
}

function pararIntervalos() {
  clearTimeout(estado.chuva);
  cancelAnimationFrame(estado.ticker);
}

function agendarProximoHeart() {
  clearTimeout(estado.chuva);
  const config = modos[estado.modo];
  estado.chuva = setTimeout(() => {
    criarCoracao();
    agendarProximoHeart();
  }, config.spawn);
}

function iniciarTicker() {
  const tick = () => {
    if (!estado.ativo) return;
    atualizarTempo();
    estado.ticker = requestAnimationFrame(tick);
  };
  estado.ticker = requestAnimationFrame(tick);
}

function removerCoracoes() {
  document.querySelectorAll('.heart, .particle').forEach(el => el.remove());
}

// ────────────────────────────── Corações ──────────────────────────────

function criarCoracao() {
  if (!estado.ativo) return;
  if (document.querySelectorAll('.heart').length >= MAX_CORACOES) return;

  const config = modos[estado.modo];
  const heart = document.createElement('div');
  heart.classList.add('heart');

  const chance = Math.random();
  if (chance < config.bonus) {
    heart.textContent = '💎';
    heart.classList.add('bonus');
    heart.dataset.valor = 5;
  } else if (chance < config.bonus + config.gold) {
    heart.textContent = '💛';
    heart.classList.add('gold');
    heart.dataset.valor = 2;
  } else {
    heart.textContent = '❤️';
    heart.dataset.valor = 1;
  }

  // Cai apenas nas faixas laterais para não cobrir o painel central
  const faixasLaterais = [
    { min: 2, max: 32 },
    { min: 68, max: 98 },
  ];
  const faixa = faixasLaterais[Math.floor(Math.random() * faixasLaterais.length)];
  heart.style.left = (faixa.min + Math.random() * (faixa.max - faixa.min)) + 'vw';
  heart.style.top = '-18vh';
  heart.style.animationDuration = randomEntre(config.speed[0], config.speed[1]) + 's';
  heart.style.animationDelay = Math.random() * 0.3 + 's';

  document.body.appendChild(heart);

  const capturar = () => {
    if (!estado.ativo || heart.dataset.capturado) return;
    heart.dataset.capturado = '1';
    registrarAcerto(parseInt(heart.dataset.valor, 10), heart.classList.contains('bonus'));
    explodir(heart);
    heart.remove();
  };

  heart.addEventListener('pointerdown', capturar);
  heart.addEventListener('click', capturar); // fallback para dispositivos sem pointer events
  heart.addEventListener('animationend', () => {
    if (!heart.dataset.capturado) registrarErro();
    heart.remove();
  });
}

// ────────────────────────────── Pontuação e combo ──────────────────────────────

function registrarAcerto(valor, bonus = false) {
  const agora = performance.now();
  if (agora - estado.ultimoClique < 1200) {
    estado.streak += 1;
    estado.mult = Math.min(3.5, 1 + estado.streak * 0.15);
  } else {
    estado.streak = 1;
    estado.mult = 1;
  }
  estado.ultimoClique = agora;

  const ganho = Math.round(valor * estado.mult);
  estado.pontos += ganho;
  if (bonus) estado.mult = Math.min(3.5, estado.mult + 0.3);
  estado.comboMax = Math.max(estado.comboMax, estado.mult);

  pontuacaoEl.textContent = estado.pontos;
  comboEl.textContent = 'x' + estado.mult.toFixed(1);
  atualizarBarra();
  mostrarToast('+' + ganho + ' pontos', 'pill-success');
}

function registrarErro() {
  if (!estado.ativo) return;
  estado.erros += 1;
  estado.streak = 0;
  estado.mult = 1;
  errosEl.textContent = estado.erros;
  comboEl.textContent = 'x1';
  mostrarToast('Perdeu um coração', 'pill-warning');
}

function atualizarTempo() {
  if (!estado.ativo) return;
  estado.tempoDecorrido = Math.floor((performance.now() - estado.tempoInicio) / 1000);
  tempoEl.textContent = estado.tempoDecorrido + 's';
}

function atualizarBarra() {
  const porcentagem = Math.min((estado.pontos / estado.objetivo) * 100, 100);
  progressoEl.style.width = porcentagem + '%';
  if (estado.pontos >= estado.objetivo) finalizar();
}

// ────────────────────────────── Efeitos visuais ──────────────────────────────

function explodir(heart) {
  for (let i = 0; i < 3; i++) {
    const p = document.createElement('div');
    p.classList.add('particle');
    p.textContent = '❤️';
    p.style.left = heart.offsetLeft + Math.random() * 20 + 'px';
    p.style.top = heart.offsetTop + 'px';
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 900);
  }
}

function mostrarToast(texto, classe) {
  toastEl.textContent = texto;
  toastEl.className = 'toast ' + classe;
  requestAnimationFrame(() => toastEl.classList.add('show'));
  setTimeout(() => toastEl.classList.remove('show'), 1100);
}

// ────────────────────────────── Tela final ──────────────────────────────

function finalizar() {
  estado.ativo = false;
  pararIntervalos();
  document.body.classList.remove('pausado');

  const frase = frases[Math.floor(Math.random() * frases.length)];
  finalFraseEl.textContent = frase;
  finalTempoEl.textContent = tempoEl.textContent;
  finalComboEl.textContent = 'x' + estado.comboMax.toFixed(1);
  finalErrosEl.textContent = estado.erros;

  if (estado.pontos > estado.recorde) {
    estado.recorde = estado.pontos;
    localStorage.setItem('recordeMary', estado.recorde);
  }
  recordeEl.textContent = estado.recorde;
  finalRecordeEl.textContent = estado.recorde;
  finalEl.style.display = 'flex';
}

// ────────────────────────────── Utilitários ──────────────────────────────

function randomEntre(min, max) {
  return (Math.random() * (max - min) + min).toFixed(2);
}

function pausarOuRetomar() {
  estado.ativo = !estado.ativo;
  document.body.classList.toggle('pausado', !estado.ativo);
  pausarBtn.textContent = estado.ativo ? '⏸ Pausar' : '▶️ Retomar';

  if (estado.ativo) {
    estado.tempoInicio = performance.now() - estado.tempoDecorrido * 1000;
    iniciarIntervalos();
  } else {
    pararIntervalos();
  }
}

// ────────────────────────────── Eventos ──────────────────────────────

dificuldadeSelect.addEventListener('change', (e) => {
  estado.modo = e.target.value;
  atualizarModo();
  iniciarJogo();
});

temaBtn.addEventListener('click', () => {
  const proximo = document.body.classList.contains('tema-claro') ? 'dark' : 'light';
  aplicarTema(proximo);
});

pausarBtn.addEventListener('click', pausarOuRetomar);

mutarBtn.addEventListener('click', () => {
  musica.muted = !musica.muted;
  mutarBtn.textContent = musica.muted ? '🔇 Som mutado' : '🔊 Som ligado';
});

reiniciarBtn.addEventListener('click', () => iniciarJogo());

// Libera o autoplay após o primeiro toque (exigência dos navegadores mobile)
document.addEventListener('click', () => {
  musica.volume = 0.4;
  musica.play();
}, { once: true });

replayBtn.addEventListener('click', () => {
  finalEl.style.display = 'none';
  iniciarJogo();
});

// ── Início ──
iniciarJogo();
