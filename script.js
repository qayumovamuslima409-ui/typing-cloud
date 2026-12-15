const wordsList = [
  'облако', 'небо', 'ветер', 'солнце', 'код', 'игра', 'экран',
  'скорость', 'клавиша', 'планета', 'звезда', 'полет', 'ракета',
  'алгоритм', 'браузер', 'проект', 'победа', 'рекорд', 'память',
  'радуга', 'океан', 'гора', 'время', 'мысль', 'успех'
];

const sky = document.getElementById('sky');
const wordInput = document.getElementById('word-input');
const scoreEl = document.getElementById('score');
const livesEl = document.getElementById('lives');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlay-title');
const overlayText = document.getElementById('overlay-text');
const startBtn = document.getElementById('start-btn');

let clouds = [];
let score = 0;
let lives = 5;
let gameRunning = false;
let spawnTimer = null;
let animationId = null;
let baseSpeed = 1.2;

function startGame() {
  clouds.forEach(c => c.element.remove());
  clouds = [];
  score = 0;
  lives = 5;
  baseSpeed = 1.2;
  gameRunning = true;

  scoreEl.textContent = score;
  livesEl.textContent = lives;
  overlay.classList.add('hidden');
  wordInput.disabled = false;
  wordInput.value = '';
  wordInput.focus();

  spawnCloud();
  spawnTimer = setInterval(spawnCloud, 2200);
  animationId = requestAnimationFrame(updateClouds);
}

function spawnCloud() {
  if (!gameRunning) return;

  const word = wordsList[Math.floor(Math.random() * wordsList.length)];
  const cloudEl = document.createElement('div');
  cloudEl.className = 'cloud';
  cloudEl.textContent = word;

  const maxTop = sky.clientHeight - 80;
  const topPos = Math.max(30, Math.floor(Math.random() * maxTop));

  cloudEl.style.top = topPos + 'px';
  cloudEl.style.left = '-160px';
  sky.appendChild(cloudEl);

  clouds.push({
    word: word,
    x: -160,
    speed: baseSpeed + Math.random() * 0.6,
    element: cloudEl
  });
}

function updateClouds() {
  if (!gameRunning) return;

  const skyWidth = sky.clientWidth;

  for (let i = clouds.length - 1; i >= 0; i--) {
    const cloud = clouds[i];
    cloud.x += cloud.speed;
    cloud.element.style.left = cloud.x + 'px';

    if (cloud.x > skyWidth) {
      cloud.element.remove();
      clouds.splice(i, 1);
      loseLife();
    }
  }

  if (gameRunning) {
    animationId = requestAnimationFrame(updateClouds);
  }
}

function loseLife() {
  lives--;
  livesEl.textContent = lives;

  if (lives <= 0) {
    endGame();
  }
}

function endGame() {
  gameRunning = false;
  clearInterval(spawnTimer);
  cancelAnimationFrame(animationId);
  wordInput.disabled = true;

  overlayTitle.textContent = 'Игра окончена!';
  overlayText.textContent = `Ваш результат: ${score} очков.`;
  startBtn.textContent = 'Сыграть ещё раз';
  overlay.classList.remove('hidden');
}

wordInput.addEventListener('input', function () {
  const typed = wordInput.value.trim().toLowerCase();

  clouds.forEach(cloud => {
    if (typed.length > 0 && cloud.word.startsWith(typed)) {
      cloud.element.classList.add('active');
      const matched = cloud.word.slice(0, typed.length);
      const rest = cloud.word.slice(typed.length);
      cloud.element.innerHTML = `<span class="matched-part">${matched}</span>${rest}`;
    } else {
      cloud.element.classList.remove('active');
      cloud.element.textContent = cloud.word;
    }
  });

  const exactIndex = clouds.findIndex(c => c.word === typed);
  if (exactIndex !== -1) {
    clouds[exactIndex].element.remove();
    clouds.splice(exactIndex, 1);

    score += 10;
    scoreEl.textContent = score;
    wordInput.value = '';

    // Постепенно увеличиваем скорость
    if (score % 50 === 0) {
      baseSpeed += 0.25;
    }

    // Сбрасываем подсветку у остальных облаков
    clouds.forEach(c => {
      c.element.classList.remove('active');
      c.element.textContent = c.word;
    });
  }
});

startBtn.addEventListener('click', startGame);