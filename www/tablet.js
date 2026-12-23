const TabletSystem = {
  currentTab: 'clues',
  clues: [
    {
      id: 'intro_log',
      title: 'ЗАПИСЬ КАМЕРЫ #01 (10 МИНУТ НАЗАД)',
      text: 'На видео человек в таком же скафандре, как у меня, подорвал шлюз и ушел вглубь станции. Нужно догнать его и открыть путь наверх.',
      secret: false
    }
  ],

  addClue(clue) {
    if (this.clues.some(c => c.id === clue.id)) return false;
    this.clues.push(clue);
    SoundEngine.playBeep(740, 0.12);
    return true;
  },

  getSecretCount() {
    return this.clues.filter(c => c.secret).length;
  },

  render(gameRef) {
    const container = document.getElementById('tablet-content');
    container.innerHTML = '';

    if (this.currentTab === 'clues') {
      const secretHeader = document.createElement('div');
      secretHeader.style.cssText = 'font-size:11px; color:#ffd166; border-bottom:1px dashed #4a3f20; padding-bottom:6px;';
      secretHeader.textContent = `СЕКРЕТНЫХ РАПОРТОВ ПОВЕРХНОСТИ НАЙДЕНО: ${this.getSecretCount()} / 5`;
      container.appendChild(secretHeader);

      this.clues.slice().reverse().forEach(c => {
        const div = document.createElement('div');
        div.className = 'clue-card' + (c.secret ? ' secret' : '');
        div.innerHTML = `<div class="clue-title">${c.secret ? '★ РАПОРТ: ' : '▸ '}${c.title}</div><div>${c.text}</div>`;
        container.appendChild(div);
      });
    } else if (this.currentTab === 'map') {
      const sectors = [
        { id: 1, name: 'СЕКТОР 01: КРИО-БЛОК И ГРУЗОВОЙ ДОК', desc: 'Точка пробуждения. Мостовой кран перекрыл главный шлюз.' },
        { id: 2, name: 'СЕКТОР 02: ЖИЛОЙ МОДУЛЬ И ОРАНЖЕРЕЯ', desc: 'Каюты экипажа, медблок и оранжерея, заросшая мутировавшей флорой.' },
        { id: 3, name: 'СЕКТОР 03: ВЫЧИСЛИТЕЛЬНЫЙ ЦЕНТР «МАТЬ»', desc: 'Серверная база данных, архив перфокарт и правда о поверхности Земли.' },
        { id: 4, name: 'СЕКТОР 04: ГЕОТЕРМАЛЬНЫЙ РЕАКТОР', desc: 'Энергетическое сердце комплекса. Требуется балансировка стержней.' },
        { id: 5, name: 'СЕКТОР 05: БУНКЕР «КОВЧЕГ» (ФИНАЛ)', desc: 'Зал нейро-капсул экипажа, встреча с Диверсантом и выбор судьбы.' }
      ];
      const curSec = window.game ? window.game.sectorId : 1;
      sectors.forEach(s => {
        const active = s.id === curSec;
        const unlocked = s.id <= (window.game ? window.game.maxSector : 1);
        const div = document.createElement('div');
        div.className = 'clue-card';
        div.style.opacity = unlocked ? '1' : '0.45';
        div.style.borderColor = active ? '#ffbe0b' : '#24593e';
        div.innerHTML = `
          <div class="clue-title">${active ? '📍 ВЫ ЗДЕСЬ: ' : (unlocked ? '✔ ' : '🔒 ')}${s.name}</div>
          <div>${unlocked ? s.desc : 'Доступ закрыт. Пройдите предыдущий сектор.'}</div>
        `;
        container.appendChild(div);
      });
    } else if (this.currentTab === 'system') {
      container.innerHTML = `
        <div class="clue-card">
          <div class="clue-title">СОСТОЯНИЕ ОБОЛОЧКИ КАССИАНА</div>
          <div>Синхронизация нейросети: 98.4% // Хроно-резонатор: АКТИВЕН</div>
        </div>
        <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:6px;">
          <button id="btn-save-now" class="term-btn">💾 СОХРАНИТЬ ПРОГРЕСС</button>
          <button id="btn-wipe-save" class="term-btn" style="border-color:#ff595e; color:#ff595e;">⚠️ СБРОСИТЬ ИГРУ</button>
        </div>
      `;
      document.getElementById('btn-save-now').onclick = () => {
        if (window.game) {
          window.game.saveGame();
          window.game.say('Прогресс записан в память терминала.');
          document.getElementById('tablet-modal').classList.add('hidden');
        }
      };
      document.getElementById('btn-wipe-save').onclick = () => {
        localStorage.removeItem('echo9_save_v1');
        location.reload();
      };
    }
  }
};

document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    TabletSystem.currentTab = btn.dataset.tab;
    TabletSystem.render();
  };
});

document.getElementById('btn-tablet').onclick = () => {
  TabletSystem.render();
  document.getElementById('tablet-modal').classList.remove('hidden');
  SoundEngine.playBeep(620, 0.08);
};

document.getElementById('close-tablet').onclick = () => {
  document.getElementById('tablet-modal').classList.add('hidden');
};
