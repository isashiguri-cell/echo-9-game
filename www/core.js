const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const VIEW_W = 960;
const VIEW_H = 540;

function resize() {
  canvas.width = window.innerWidth * window.devicePixelRatio;
  canvas.height = window.innerHeight * window.devicePixelRatio;
}
window.addEventListener('resize', resize);
resize();

// Объединяем все 5 секторов из модулей
const ALL_SECTORS = {
  1: Sectors12[1],
  2: Sectors12[2],
  3: Sectors345[3],
  4: Sectors345[4],
  5: Sectors345[5]
};

const game = {
  sectorId: 1,
  maxSector: 1,
  era: 'present',
  cameraX: 0,
  glitchTimer: 0,
  scanTimer: 0,
  speech: null,
  inventory: [],
  selectedItem: null,
  player: {
    x: 150,
    y: 425,
    targetX: 150,
    facing: 1,
    walkFrame: 0,
    hidden: false
  },
  droid: {
    active: false,
    x: 900,
    minX: 600,
    maxX: 1150,
    dir: 1,
    speed: 2
  },
  flags: {},
  pendingAction: null,
  bubbles: Array.from({ length: 30 }, () => ({
    x: Math.random() * 1800,
    y: Math.random() * 240,
    r: 1.5 + Math.random() * 3,
    spd: 0.4 + Math.random() * 0.8
  })),

  init() {
    window.game = this;
    if (!this.loadGame()) {
      this.loadSector(1, true);
      this.say('Голова раскалывается... Нужно выбраться из Крио-дока.');
    }
    this.loop();
  },

  getCurrentSector() {
    return ALL_SECTORS[this.sectorId];
  },

  loadSector(id, silent = false) {
    this.sectorId = id;
    if (id > this.maxSector) this.maxSector = id;
    this.era = 'present';
    const sec = this.getCurrentSector();
    this.player.x = sec.spawnX;
    this.player.targetX = sec.spawnX;
    this.cameraX = Math.max(0, sec.spawnX - VIEW_W * 0.35);
    this.pendingAction = null;

    if (sec.droid && sec.droid.activeInPast) {
      this.droid = {
        active: true,
        x: sec.droid.x,
        minX: sec.droid.minX,
        maxX: sec.droid.maxX,
        dir: 1,
        speed: sec.droid.speed
      };
    } else {
      this.droid.active = false;
    }

    this.updateHUD();
    this.saveGame();
    if (!silent) {
      SoundEngine.playBeep(700, 0.14);
      this.say(`Вход выполнен: ${sec.title}`);
    }
  },

  updateHUD() {
    const sec = this.getCurrentSector();
    const badge = document.getElementById('era-badge');
    if (this.era === 'past') {
      badge.className = 'era-past';
      badge.textContent = `ПРОШЛОЕ (1986) // ${sec.title}`;
    } else {
      badge.className = 'era-present';
      badge.textContent = `НАСТОЯЩЕЕ // ${sec.title}`;
    }
    this.renderInventory();
  },

  say(text) {
    this.speech = { text, timer: 190 };
  },

  addItem(item) {
    if (this.inventory.some(i => i.id === item.id)) return;
    this.inventory.push(item);
    this.renderInventory();
    this.saveGame();
  },

  removeItem(id) {
    this.inventory = this.inventory.filter(i => i.id !== id);
    if (this.selectedItem === id) this.selectedItem = null;
    this.renderInventory();
    this.saveGame();
  },

  renderInventory() {
    const bar = document.getElementById('inventory-slots');
    bar.innerHTML = '';
    this.inventory.forEach(item => {
      const el = document.createElement('div');
      el.className = 'inv-slot' + (this.selectedItem === item.id ? ' selected' : '');
      el.innerHTML = `${item.icon}<span>${item.name}</span>`;
      el.onclick = () => {
        this.selectedItem = this.selectedItem === item.id ? null : item.id;
        SoundEngine.playBeep(520, 0.06);
        this.renderInventory();
      };
      bar.appendChild(el);
    });
  },

  switchEra() {
    const sec = this.getCurrentSector();
    if (!sec.anomalies || sec.anomalies.length === 0) return;
    this.era = this.era === 'present' ? 'past' : 'present';
    this.glitchTimer = 24;
    SoundEngine.playChronoShift();
    this.updateHUD();
    if (this.era === 'past') {
      this.say('Хроно-сдвиг: 1986 год. Избегай сканеров дроидов!');
    } else {
      this.say('Возврат в Настоящее.');
    }
  },

  saveGame() {
    try {
      const data = {
        sectorId: this.sectorId,
        maxSector: this.maxSector,
        flags: this.flags,
        inventory: this.inventory,
        clues: TabletSystem.clues
      };
      localStorage.setItem('echo9_save_v1', JSON.stringify(data));
    } catch (e) {}
  },

  loadGame() {
    try {
      const raw = localStorage.getItem('echo9_save_v1');
      if (!raw) return false;
      const data = JSON.parse(raw);
      this.flags = data.flags || {};
      this.inventory = data.inventory || [];
      this.maxSector = data.maxSector || 1;
      if (data.clues) TabletSystem.clues = data.clues;
      this.loadSector(data.sectorId || 1, true);
      this.say('Синхронизация восстановлена. Загружено последнее сохранение.');
      return true;
    } catch (e) {
      return false;
    }
  },

  triggerEnding(type) {
    const modal = document.getElementById('ending-modal');
    const codeEl = document.getElementById('ending-code');
    const titleEl = document.getElementById('ending-title');
    const descEl = document.getElementById('ending-desc');

    if (type === 'sleep') {
      codeEl.textContent = 'КОНЦОВКА 1 ИЗ 3 // ЗАМКНУТЫЙ КРУГ';
      titleEl.textContent = 'ПРОТОКОЛ «ВЕЧНЫЙ СОН»';
      descEl.textContent = 'Вы перезапустили реактор. 200 человек продолжили видеть бесконечный сон о прошлом. ИИ «МАТЬ» стерла вашу память, и через мгновение вы снова откроете глаза в Криокапсуле #04...';
    } else if (type === 'silence') {
      codeEl.textContent = 'КОНЦОВКА 2 ИЗ 3 // ОСВОБОЖДЕНИЕ';
      titleEl.textContent = 'ПРОТОКОЛ «ТИШИНА»';
      descEl.textContent = 'Серверы «Ковчега» остановлены. Симуляция погасла, подарив измученным сознаниям экипажа долгожданный покой. Глубоководная станция «Эхо-9» погрузилась в тишину океана.';
    } else if (type === 'dawn') {
      codeEl.textContent = 'СЕКРЕТНАЯ КОНЦОВКА 3 ИЗ 3 // ИСТИНА';
      titleEl.textContent = 'ПРОТОКОЛ «РАССВЕТ»';
      descEl.textContent = 'Благодаря собранным рапортам вы запустили аварийное всплытие модуля «Ковчег»! Гермошлюзы открылись навстречу чистому морскому ветру и солнцу возрожденной Земли. Экипаж пробуждается для новой жизни.';
    }

    localStorage.removeItem('echo9_save_v1');
    modal.classList.remove('hidden');
  },
  update() {
    const sec = this.getCurrentSector();
    const p = this.player;
    const dx = p.targetX - p.x;

    if (Math.abs(dx) > 3) {
      p.facing = dx > 0 ? 1 : -1;
      p.x += p.facing * 3.6;
      p.walkFrame += 0.22;
    } else if (this.pendingAction) {
      const fn = this.pendingAction;
      this.pendingAction = null;
      fn();
    }

    // Плавное следование камеры
    const targetCam = Math.max(0, Math.min(sec.width - VIEW_W, p.x - VIEW_W * 0.4));
    this.cameraX += (targetCam - this.cameraX) * 0.12;

    // Проверка зоны Хроно-аномалии
    const nearAnomaly = (sec.anomalies || []).some(
      a => Math.hypot(p.x - a.x, (p.y - 50) - a.y) < a.r + 38
    );
    document.getElementById('btn-chrono').disabled = !nearAnomaly;

    // Скрытность в нишах вентиляции
    p.hidden = (sec.hidingSpots || []).some(h => p.x >= h.x && p.x <= h.x + h.w);

    // Патрульный дроид в Прошлом
    if (this.era === 'past' && this.droid.active) {
      const d = this.droid;
      d.x += d.dir * d.speed;
      if (d.x > d.maxX) d.dir = -1;
      if (d.x < d.minX) d.dir = 1;

      if (Math.abs(d.x - p.x) < 130 && !p.hidden) {
        SoundEngine.playAlert();
        this.switchEra();
        this.say('Дроид заметил меня! Аварийный выброс в Настоящее!');
      }
    }
  },

  drawSectorSpecifics(sec, isPast) {
    // Иллюминаторы с океаном и пузырьками
    for (let wx = 180; wx < sec.width - 150; wx += 340) {
      ctx.fillStyle = isPast ? '#0d3b4c' : '#061821';
      ctx.beginPath();
      ctx.arc(wx, 185, 48, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = isPast ? '#3a6b88' : '#26323d';
      ctx.stroke();
    }

    // Пузырьки за окнами
    ctx.fillStyle = 'rgba(130, 220, 255, 0.25)';
    this.bubbles.forEach(b => {
      b.y -= b.spd;
      if (b.y < 135) b.y = 235;
      ctx.beginPath();
      ctx.arc(b.x % sec.width, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Уникальные декорации для каждого сектора
    if (sec.id === 1) {
      const craneX = this.flags.craneMovedLeft ? 540 : 1230;
      if (isPast) {
        ctx.fillStyle = '#e09f3e';
        ctx.fillRect(craneX, 95, 165, 32);
      } else {
        ctx.fillStyle = '#5c331d';
        ctx.fillRect(craneX, 365, 165, 60);
      }
    } else if (sec.id === 2) {
      // Корни оранжереи у правого шлюза
      if (!isPast && !this.flags.rootsCleared) {
        ctx.strokeStyle = '#2d6a4f';
        ctx.lineWidth = 8;
        for (let i = 0; i < 6; i++) {
          ctx.beginPath();
          ctx.moveTo(1430 + i * 20, 425);
          ctx.quadraticCurveTo(1450, 320, 1520 - i * 15, 255);
          ctx.stroke();
        }
      }
    } else if (sec.id === 3) {
      // Серверные стойки ИИ «МАТЬ»
      for (let sx = 320; sx < 1300; sx += 220) {
        ctx.fillStyle = isPast ? '#162d3d' : '#10161d';
        ctx.fillRect(sx, 230, 75, 195);
        ctx.fillStyle = isPast ? '#33ff88' : '#ff595e';
        ctx.fillRect(sx + 15, 255, 45, 8);
      }
    } else if (sec.id === 4) {
      // Светящаяся колонна геотермального реактора
      const glowColor = this.flags.reactorStable ? 'rgba(51, 255, 136, 0.35)' : 'rgba(255, 157, 102, 0.35)';
      ctx.fillStyle = glowColor;
      ctx.fillRect(895, 80, 90, 345);
    } else if (sec.id === 5) {
      // Нейро-капсулы экипажа в бункере «Ковчег»
      for (let px = 430; px <= 630; px += 50) {
        ctx.fillStyle = '#1d4e68';
        ctx.fillRect(px, 285, 34, 140);
        ctx.fillStyle = '#66e3ff';
        ctx.fillRect(px + 8, 305, 18, 45);
      }
      // Фигура Двойника у главного пульта
      ctx.fillStyle = '#6c757d';
      ctx.fillRect(810, 348, 28, 77);
      ctx.fillStyle = '#adb5bd';
      ctx.beginPath();
      ctx.arc(824, 336, 15, 0, Math.PI * 2);
      ctx.fill();
    }
  },

  drawScene() {
    const sec = this.getCurrentSector();
    const isPast = this.era === 'past';

    // Фон отсека
    ctx.fillStyle = isPast ? '#10222e' : '#080c10';
    ctx.fillRect(0, 0, sec.width, VIEW_H);

    // Переборки и балки
    for (let x = 0; x < sec.width; x += 220) {
      ctx.fillStyle = isPast ? '#173242' : '#10161e';
      ctx.fillRect(x, 55, 22, 370);
    }

    this.drawSectorSpecifics(sec, isPast);

    // Пол
    ctx.fillStyle = isPast ? '#1b3647' : '#13181f';
    ctx.fillRect(0, 425, sec.width, 115);
    ctx.strokeStyle = isPast ? '#48cae4' : '#633c24';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 425);
    ctx.lineTo(sec.width, 425);
    ctx.stroke();

    // Зоны Хроно-аномалий
    (sec.anomalies || []).forEach(a => {
      const pulse = Math.sin(Date.now() * 0.005) * 6;
      const grad = ctx.createRadialGradient(a.x, a.y, 6, a.x, a.y, a.r + pulse);
      grad.addColorStop(0, 'rgba(72, 202, 228, 0.55)');
      grad.addColorStop(1, 'rgba(72, 202, 228, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r + pulse, 0, Math.PI * 2);
      ctx.fill();
    });

    // Ниши укрытий
    (sec.hidingSpots || []).forEach(h => {
      ctx.fillStyle = '#040608';
      ctx.fillRect(h.x, 310, h.w, 115);
      ctx.strokeStyle = isPast ? '#3a6b88' : '#2e241b';
      ctx.strokeRect(h.x, 310, h.w, 115);
    });

    // Интерактивные объекты
    const spots = sec.getHotspots(this.era, this.flags);
    spots.forEach(s => {
      ctx.strokeStyle = this.scanTimer > 0 ? '#33ff88' : 'rgba(120, 180, 160, 0.28)';
      ctx.lineWidth = this.scanTimer > 0 ? 2.5 : 1.2;
      if (this.scanTimer > 0) ctx.setLineDash([6, 4]);
      ctx.strokeRect(s.x, s.y, s.w, s.h);
      ctx.setLineDash([]);

      if (this.scanTimer > 0 && s.label) {
        ctx.fillStyle = '#80ffba';
        ctx.font = 'bold 11px Courier New';
        ctx.fillText(s.label, s.x, s.y - 6);
      }
    });
    if (this.scanTimer > 0) this.scanTimer--;

    // Патрульный дроид в Прошлом
    if (isPast && this.droid.active) {
      const d = this.droid;
      ctx.fillStyle = '#ff4d6d';
      ctx.beginPath();
      ctx.arc(d.x, 365, 21, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 77, 109, 0.22)';
      ctx.beginPath();
      ctx.moveTo(d.x, 365);
      ctx.lineTo(d.x + d.dir * 130, 310);
      ctx.lineTo(d.x + d.dir * 130, 425);
      ctx.closePath();
      ctx.fill();
    }

    // Главный герой Кассиан
    const p = this.player;
    const bob = Math.sin(p.walkFrame) * 3;
    ctx.save();
    ctx.translate(p.x, p.y);
    if (p.hidden && isPast) ctx.globalAlpha = 0.42;

    ctx.fillStyle = '#4a5759';
    ctx.fillRect(-16, -78 + bob, 32, 54);
    ctx.fillStyle = '#2b3336';
    ctx.fillRect(-14, -24, 11, 24);
    ctx.fillRect(3, -24, 11, 24);

    ctx.fillStyle = '#8d99ae';
    ctx.beginPath();
    ctx.arc(0, -92 + bob, 18, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffb703';
    ctx.fillRect(p.facing > 0 ? 4 : -15, -98 + bob, 12, 9);

    // Луч фонаря на шлеме в темном Настоящем
    if (!isPast) {
      const beam = ctx.createLinearGradient(0, -92, p.facing * 260, -60);
      beam.addColorStop(0, 'rgba(255, 230, 150, 0.36)');
      beam.addColorStop(1, 'rgba(255, 230, 150, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(p.facing * 14, -92 + bob);
      ctx.lineTo(p.facing * 260, -165);
      ctx.lineTo(p.facing * 260, 10);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  },

  loop() {
    this.update();

    ctx.save();
    const scaleX = canvas.width / VIEW_W;
    const scaleY = canvas.height / VIEW_H;
    ctx.scale(scaleX, scaleY);

    ctx.save();
    ctx.translate(-this.cameraX, 0);
    this.drawScene();
    ctx.restore();

    // Облачко мыслей героя
    if (this.speech && this.speech.timer > 0) {
      this.speech.timer--;
      ctx.font = 'bold 13px Courier New';
      const w = ctx.measureText(this.speech.text).width + 26;
      const x = Math.max(16, Math.min(VIEW_W - w - 16, this.player.x - this.cameraX - w / 2));
      const y = 290;
      ctx.fillStyle = 'rgba(8, 16, 14, 0.94)';
      ctx.strokeStyle = '#33ff88';
      ctx.lineWidth = 1.5;
      ctx.fillRect(x, y, w, 34);
      ctx.strokeRect(x, y, w, 34);
      ctx.fillStyle = '#80ffba';
      ctx.fillText(this.speech.text, x + 13, y + 21);
    }

    // Эффект искажения при хроно-сдвиге
    if (this.glitchTimer > 0) {
      this.glitchTimer--;
      ctx.fillStyle = this.glitchTimer % 2 === 0 ? 'rgba(72, 202, 228, 0.24)' : 'rgba(255, 190, 11, 0.2)';
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    }

    ctx.restore();
    requestAnimationFrame(() => this.loop());
  }
};

// События интерфейса
document.getElementById('btn-chrono').onclick = () => {
  if (!document.getElementById('btn-chrono').disabled) game.switchEra();
};

document.getElementById('btn-scan').onclick = () => {
  game.scanTimer = 160;
  SoundEngine.playBeep(680, 0.08);
};

document.getElementById('btn-restart').onclick = () => {
  localStorage.removeItem('echo9_save_v1');
  location.reload();
};

canvas.addEventListener('pointerdown', (e) => {
  const rect = canvas.getBoundingClientRect();
  const scaleX = VIEW_W / rect.width;
  const scaleY = VIEW_H / rect.height;
  const worldX = (e.clientX - rect.left) * scaleX + game.cameraX;
  const worldY = (e.clientY - rect.top) * scaleY;

  const sec = game.getCurrentSector();
  const spots = sec.getHotspots(game.era, game.flags);
  for (const s of spots) {
    if (worldX >= s.x && worldX <= s.x + s.w && worldY >= s.y && worldY <= s.y + s.h) {
      game.player.targetX = s.walkX;
      game.pendingAction = () => s.interact(game);
      return;
    }
  }

  game.pendingAction = null;
  game.player.targetX = Math.max(70, Math.min(sec.width - 80, worldX));
});

game.init();
