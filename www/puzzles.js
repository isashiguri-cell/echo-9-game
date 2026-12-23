const PuzzleSystem = {
  openModal(titleText, htmlContent) {
    document.getElementById('puzzle-title').textContent = titleText;
    const body = document.getElementById('puzzle-body');
    body.innerHTML = htmlContent;
    document.getElementById('puzzle-modal').classList.remove('hidden');
    SoundEngine.playBeep(580, 0.08);
  },

  closeModal() {
    document.getElementById('puzzle-modal').classList.add('hidden');
  },

  // СЕКТОР 1: Терминал мостового крана (1986)
  openCraneTerminal(flags, onComplete) {
    const renderUI = () => {
      const posLabel = flags.craneMovedLeft
        ? 'ЛЕВЫЙ СЕКТОР (Гермошлюз свободен)'
        : 'ПРАВЫЙ СЕКТОР (Над гермошлюзом)';

      this.openModal('ПУЛЬТ МОСТОВОГО КРАНА // ДОК-01 (1986)', `
        <div style="padding:10px; text-align:center;">
          <p style="margin-bottom:10px;">ПОЗИЦИЯ КРАНА: <strong style="color:#66e3ff">${posLabel}</strong></p>
          <p style="font-size:12px; color:#8ab8a0; margin-bottom:14px;">
            Перемещение крана в прошлом изменит место его обрушения в настоящем.
          </p>
          <button id="move-crane-left" class="term-btn" ${flags.craneMovedLeft ? 'disabled' : ''}>◀ ПЕРЕГНАТЬ КРАН ВЛЕВО</button>
          <button id="move-crane-right" class="term-btn" ${!flags.craneMovedLeft ? 'disabled' : ''}>ПЕРЕГНАТЬ КРАН ВПРАВО ▶</button>
        </div>
      `);

      document.getElementById('move-crane-left').onclick = () => {
        flags.craneMovedLeft = true;
        SoundEngine.playBeep(820, 0.15);
        renderUI();
        if (onComplete) onComplete();
      };
      document.getElementById('move-crane-right').onclick = () => {
        flags.craneMovedLeft = false;
        SoundEngine.playBeep(420, 0.15);
        renderUI();
      };
    };
    renderUI();
  },

  // СЕКТОР 2: Синтезатор гербицида в Медблоке (1986)
  // Рецепт из дневника ботаника: 2 части Хлора (A), 1 часть Изотопа-Б (B), 3 части Катализатора (C) -> [2, 1, 3]
  openChemLab(flags, onComplete) {
    let mix =;
    const renderUI = () => {
      this.openModal('ХИМ-СИНТЕЗАТОР МЕДБЛОКА // РЕЦЕПТ ДЕФОЛИАНТА', `
        <div style="text-align:center; padding:8px;">
          <p style="font-size:12px; color:#a3d9c0; margin-bottom:12px;">
            Смешайте компоненты согласно формуле из журнала оранжереи (Сумма доз = 6):
          </p>
          <div style="display:flex; justify-content:space-around; margin-bottom:14px;">
            <div>
              <div>РЕАГЕНТ [A]</div>
              <div style="font-size:22px; color:#66e3ff; margin:6px 0;">${mix[0]}</div>
              <button class="term-btn" id="add-a">+1</button>
            </div>
            <div>
              <div>ИЗОТОП [B]</div>
              <div style="font-size:22px; color:#ffd166; margin:6px 0;">${mix[1]}</div>
              <button class="term-btn" id="add-b">+1</button>
            </div>
            <div>
              <div>КАТАЛИЗАТОР [C]</div>
              <div style="font-size:22px; color:#ff6b6b; margin:6px 0;">${mix[2]}</div>
              <button class="term-btn" id="add-c">+1</button>
            </div>
          </div>
          <button id="chem-reset" class="term-btn">СБРОС</button>
          <button id="chem-synth" class="term-btn">ЗАПУСТИТЬ СИНТЕЗ</button>
        </div>
      `);

      document.getElementById('add-a').onclick = () => { mix[0] = (mix[0] + 1) % 5; SoundEngine.playBeep(500); renderUI(); };
      document.getElementById('add-b').onclick = () => { mix[1] = (mix[1] + 1) % 5; SoundEngine.playBeep(550); renderUI(); };
      document.getElementById('add-c').onclick = () => { mix[2] = (mix[2] + 1) % 5; SoundEngine.playBeep(600); renderUI(); };
      document.getElementById('chem-reset').onclick = () => { mix =; renderUI(); };
      document.getElementById('chem-synth').onclick = () => {
        if (mix[0] === 2 && mix[1] === 1 && mix[2] === 3) {
          flags.herbicideCrafted = true;
          SoundEngine.playBeep(920, 0.25);
          this.closeModal();
          if (onComplete) onComplete();
        } else {
          SoundEngine.playAlert();
          mix =;
          renderUI();
        }
      };
    };
    renderUI();
  },

  // СЕКТОР 3: Кодовый терминал ИИ «МАТЬ» (Код 4-8-1-5 складывается из двух времен)
  openServerCode(flags, onComplete) {
    let digits =;
    const renderUI = () => {
      this.openModal('ЯДРО ИИ «МАТЬ» // ВВОД МАСТЕР-КОДА ДОСТУПА', `
        <div style="text-align:center; padding:10px;">
          <p style="font-size:12px; color:#a3d9c0; margin-bottom:12px;">
            Первые две цифры найдены в архиве 1986 года, последние две — на уцелевшем терминале в Настоящем.
          </p>
          <div style="display:flex; justify-content:center; gap:12px; margin-bottom:16px;">
            ${digits.map((d, i) => `
              <div style="border:1px solid #33ff88; padding:10px 14px; border-radius:6px;">
                <div style="font-size:24px; margin-bottom:6px;">${d}</div>
                <button class="term-btn" data-idx="${i}" style="padding:4px 10px;">▲</button>
              </div>
            `).join('')}
          </div>
          <button id="check-code-btn" class="term-btn">ПОДТВЕРДИТЬ КОД</button>
        </div>
      `);

      document.querySelectorAll('[data-idx]').forEach(btn => {
        btn.onclick = () => {
          const i = Number(btn.dataset.idx);
          digits[i] = (digits[i] + 1) % 10;
          SoundEngine.playBeep(640);
          renderUI();
        };
      });

      document.getElementById('check-code-btn').onclick = () => {
        if (digits.join('') === '4815') {
          flags.serverUnlocked = true;
          SoundEngine.playBeep(960, 0.3);
          this.closeModal();
          if (onComplete) onComplete();
        } else {
          SoundEngine.playAlert();
        }
      };
    };
    renderUI();
  },

  // СЕКТОР 4: Балансировка стержней Геотермального Реактора
  // Нужно выставить все 3 контура в значение 50% (зеленая зона)
  openReactorPuzzle(flags, onComplete) {
    let rods =; // Шаг изменения связан между стержнями
    const renderUI = () => {
      const balanced = rods.every(v => v === 50);
      this.openModal('ГЕОТЕРМАЛЬНЫЙ РЕАКТОР // СТАБИЛИЗАЦИЯ КОНТУРОВ', `
        <div style="text-align:center; padding:8px;">
          <p style="font-size:12px; color:#a3d9c0; margin-bottom:10px;">
            Выровняйте мощность всех трех турбин ровно на <strong>50%</strong> для питания лифта в «Ковчег»:
          </p>
          <div style="display:flex; justify-content:space-around; margin-bottom:14px;">
            ${rods.map((val, idx) => `
              <div style="border:1px solid ${val === 50 ? '#33ff88' : '#ff9d66'}; padding:10px; border-radius:6px; width:30%;">
                <div>КОНТУР 0${idx + 1}</div>
                <div style="font-size:20px; margin:8px 0; color:${val === 50 ? '#33ff88' : '#ffbe0b'};">${val}%</div>
                <button class="term-btn rod-btn" data-rod="${idx}">ИМПУЛЬС</button>
              </div>
            `).join('')}
          </div>
          ${balanced ? '<button id="reactor-lock" class="term-btn" style="border-color:#ffd166; color:#ffd166;">ЗАФИКСИРОВАТЬ ПОДАЧУ ЭНЕРГИИ</button>' : ''}
        </div>
      `);

      document.querySelectorAll('.rod-btn').forEach(btn => {
        btn.onclick = () => {
          const idx = Number(btn.dataset.rod);
          SoundEngine.playBeep(480 + idx * 90);
          if (idx === 0) { rods[0] = Math.min(95, rods[0] + 15); rods[1] = Math.max(5, rods[1] - 15); }
          if (idx === 1) { rods[1] = Math.min(95, rods[1] + 15); rods[2] = Math.max(5, rods[2] + 15); }
          if (idx === 2) { rods[2] = Math.max(5, rods[2] - 15); rods[0] = Math.max(5, rods[0] - 15); }
          renderUI();
        };
      });

      const lockBtn = document.getElementById('reactor-lock');
      if (lockBtn) {
        lockBtn.onclick = () => {
          flags.reactorStable = true;
          SoundEngine.playBeep(980, 0.35);
          this.closeModal();
          if (onComplete) onComplete();
        };
      }
    };
    renderUI();
  },

  // СЕКТОР 5: Финальный пульт Бункера «Ковчег» (3 концовки)
  openFinalConsole(secretCount, onEnding) {
    const canDawn = secretCount >= 5;
    this.openModal('ЦЕНТРАЛЬНЫЙ ПУЛЬТ «КОВЧЕГА» // ВЫБОР ПРОТОКОЛА', `
      <div style="padding:8px;">
        <p style="margin-bottom:12px; color:#c7f9cc;">
          Двойник (твоя прошлая копия) опускает оружие: <em>«Я пытался разбудить их... ИИ „МАТЬ“ держит 200 человек в вечном повторении одного дня. Решай сам, Кассиан».</em>
        </p>
        <div style="display:flex; flex-direction:column; gap:8px;">
          <button id="end-sleep" class="term-btn">
            [ПРОТОКОЛ А: ВЕЧНЫЙ СОН] Перезапустить реактор, оставить людей в симуляции и стереть себе память.
          </button>
          <button id="end-silence" class="term-btn" style="border-color:#ff9d66; color:#ff9d66;">
            [ПРОТОКОЛ Б: ТИШИНА] Отключить серверы «Ковчега» и подарить экипажу покой.
          </button>
          <button id="end-dawn" class="term-btn" style="border-color:#ffd166; color:#ffd166;" ${canDawn ? '' : 'disabled'}>
            [ПРОТОКОЛ В: РАССВЕТ] ${canDawn
              ? 'Запустить аварийное всплытие модуля на очистившуюся поверхность Земли!'
              : `ЗАБЛОКИРОВАНО (Собрано секретных рапортов поверхности: ${secretCount}/5)`}
          </button>
        </div>
      </div>
    `);

    document.getElementById('end-sleep').onclick = () => { this.closeModal(); onEnding('sleep'); };
    document.getElementById('end-silence').onclick = () => { this.closeModal(); onEnding('silence'); };
    if (canDawn) {
      document.getElementById('end-dawn').onclick = () => { this.closeModal(); onEnding('dawn'); };
    }
  }
};

document.getElementById('close-puzzle').onclick = () => PuzzleSystem.closeModal();
