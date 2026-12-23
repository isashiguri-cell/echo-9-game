const Sectors12 = {
  // ==========================================
  // СЕКТОР 1: КРИО-БЛОК И ГРУЗОВОЙ ДОК
  // ==========================================
  1: {
    id: 1,
    title: 'СЕКТОР 01: КРИО-ДОК',
    width: 1600,
    spawnX: 150,
    anomalies: [
      { x: 450, y: 340, r: 65 },
      { x: 1120, y: 340, r: 65 }
    ],
    hidingSpots: [
      { x: 760, w: 90 }
    ],
    droid: { activeInPast: true, x: 960, minX: 680, maxX: 1210, speed: 1.8 },

    getHotspots(era, flags) {
      if (era === 'present') {
        return [
          {
            id: 's1_cryo', x: 105, y: 290, w: 85, h: 135, walkX: 150, label: 'КРИОКАПСУЛА #04',
            interact(g) {
              g.say('Стекло криокапсулы выбито изнутри. На панели дата: 2026 год...');
            }
          },
          {
            id: 's1_cam', x: 260, y: 320, w: 70, h: 90, walkX: 295, label: 'МОНИТОР ОХРАНЫ',
            interact(g) {
              g.say('На повторе двойник в моем скафандре бежит к шлюзу в Сектор 02.');
              document.getElementById('btn-tablet').click();
            }
          },
          {
            id: 's1_secret', x: 760, y: 310, w: 90, h: 115, walkX: 805, label: 'ВСКРЫТАЯ ОБШИВКА',
            interact(g) {
              const ok = TabletSystem.addClue({
                id: 'secret_1',
                title: 'МЕТЕО-СВОДКА #01 (ВНЕШНИЙ БУЙ)',
                text: 'Уровень радиации и токсинов в верхних слоях океана упал ниже критической отметки. Биосфера начала восстанавливаться.',
                secret: true
              });
              g.say(ok ? '★ Нашел зашифрованный чип метео-буя! Записано в журнал.' : 'Тайник пуст.');
            }
          },
          {
            id: 's1_crane',
            x: flags.craneMovedLeft ? 540 : 1230,
            y: 280, w: 165, h: 145,
            walkX: flags.craneMovedLeft ? 620 : 1200,
            label: 'ОБЛОМКИ КРАНА',
            interact(g) {
              g.say(flags.craneMovedLeft
                ? 'Кран рухнул в левой части дока — путь к гермошлюзу свободен!'
                : 'Многотонный кран завалил выход. В настоящем его не поднять.');
            }
          },
          {
            id: 's1_exit', x: 1420, y: 265, w: 110, h: 160, walkX: 1390, label: 'ШЛЮЗ -> СЕКТОР 02',
            interact(g) {
              if (!flags.craneMovedLeft) {
                g.say('Шлюз завален обломками мостового крана!');
              } else {
                g.loadSector(2);
              }
            }
          }
        ];
      } else {
        return [
          {
            id: 's1_desk', x: 600, y: 345, w: 95, h: 80, walkX: 645, label: 'СТОЛ ОПЕРАТОРА',
            interact(g) {
              if (!flags.s1_keycard) {
                flags.s1_keycard = true;
                g.addItem({ id: 's1_card', icon: '💳', name: 'Карта Дока' });
                g.say('Взял ключ-карту оператора мостового крана!');
              } else {
                g.say('На столе кружка еще горячего кофе... Экипаж был здесь секунду назад.');
              }
            }
          },
          {
            id: 's1_hide', x: 760, y: 310, w: 90, h: 115, walkX: 805, label: 'НИША ВЕНТИЛЯЦИИ',
            interact(g) {
              g.say('В тени вентиляции сканер дроида меня не достанет.');
            }
          },
          {
            id: 's1_console', x: 1265, y: 315, w: 85, h: 110, walkX: 1240, label: 'ПУЛЬТ КРАНА',
            interact(g) {
              if (g.selectedItem === 's1_card' || flags.s1_unlocked) {
                flags.s1_unlocked = true;
                g.removeItem('s1_card');
                PuzzleSystem.openCraneTerminal(flags, () => {
                  g.say('Кран отогнан влево! Пора возвращаться в Настоящее.');
                });
              } else {
                g.say('Пульт заблокирован. Нужна ключ-карта оператора со стола.');
              }
            }
          }
        ];
      }
    }
  },

  // ==========================================
  // СЕКТОР 2: ЖИЛОЙ МОДУЛЬ И ОРАНЖЕРЕЯ
  // ==========================================
  2: {
    id: 2,
    title: 'СЕКТОР 02: ОРАНЖЕРЕЯ',
    width: 1750,
    spawnX: 130,
    anomalies: [
      { x: 380, y: 340, r: 65 },
      { x: 1250, y: 340, r: 65 }
    ],
    hidingSpots: [
      { x: 640, w: 95 },
      { x: 1060, w: 95 }
    ],
    droid: { activeInPast: true, x: 880, minX: 540, maxX: 1180, speed: 2.1 },

    getHotspots(era, flags) {
      if (era === 'present') {
        return [
          {
            id: 's2_back', x: 40, y: 270, w: 70, h: 155, walkX: 110, label: '<- СЕКТОР 01',
            interact(g) { g.loadSector(1); }
          },
          {
            id: 's2_quarters', x: 240, y: 310, w: 100, h: 115, walkX: 290, label: 'КАЮТА КАССИАНА',
            interact(g) {
              const ok = TabletSystem.addClue({
                id: 'clue_s2_diary',
                title: 'ЛИЧНЫЙ ДНЕВНИК ИНЖЕНЕРА КАССИАНА (1986)',
                text: '«Если с моим телом что-то случится, ИИ „МАТЬ“ обещала сохранить мое сознание в резервной матрице. Но я не доверяю этой машине...»',
                secret: false
              });
              g.say(ok ? 'Это моя каюта... Запись добавлена в журнал.' : 'Старые вещи покрыты пылью.');
            }
          },
          {
            id: 's2_secret2', x: 640, y: 310, w: 95, h: 115, walkX: 685, label: 'ГЕРБАРИЙ ПОД СТЕКЛОМ',
            interact(g) {
              const ok = TabletSystem.addClue({
                id: 'secret_2',
                title: 'ОТЧЕТ БОТАНИКА #02 (АТМОСФЕРА)',
                text: 'Образцы водорослей, поднятые с поверхности через шлюз, впервые за 40 лет дали здоровые побеги на солнечном свету!',
                secret: true
              });
              g.say(ok ? '★ Нашел отчет ботаника о жизни на поверхности!' : 'Капсула с образцом пуста.');
            }
          },
          {
            id: 's2_roots', x: 1430, y: 255, w: 130, h: 170, walkX: 1400, label: 'ГЕРМОШЛЮЗ -> СЕКТОР 03',
            interact(g) {
              if (!flags.rootsCleared) {
                g.say('Огромные мутировавшие корни из оранжереи намертво заплели шлюз! Нужно уничтожить их в прошлом.');
              } else {
                g.loadSector(3);
              }
            }
          }
        ];
      } else {
        return [
          {
            id: 's2_botany_note', x: 500, y: 340, w: 85, h: 85, walkX: 540, label: 'ЖУРНАЛ ОРАНЖЕРЕИ',
            interact(g) {
              TabletSystem.addClue({
                id: 'clue_chem_recipe',
                title: 'ФОРМУЛА ДЕФОЛИАНТА (МЕДБЛОК)',
                text: 'Для подавления агрессивного роста корней смешать в синтезаторе: Реагент [A] = 2 дозы, Изотоп [B] = 1 доза, Катализатор [C] = 3 дозы.',
                secret: false
              });
              g.say('Записал рецепт дефолианта в планшет! Пора в медблок.');
            }
          },
          {
            id: 's2_medlab', x: 860, y: 310, w: 110, h: 115, walkX: 915, label: 'СИНТЕЗАТОР МЕДБЛОКА',
            interact(g) {
              if (flags.herbicideCrafted) {
                g.say('Капсула с дефолиантом уже синтезирована.');
                return;
              }
              PuzzleSystem.openChemLab(flags, () => {
                g.addItem({ id: 'herbicide', icon: '🧪', name: 'Дефолиант' });
                g.say('Дефолиант готов! Осталось залить его в систему полива оранжереи.');
              });
            }
          },
          {
            id: 's2_irrigation', x: 1370, y: 315, w: 95, h: 110, walkX: 1350, label: 'БАК ПОЛИВА ОРАНЖЕРЕИ',
            interact(g) {
              if (flags.rootsCleared) {
                g.say('Дефолиант в системе — корни не разрастутся.');
              } else if (g.selectedItem === 'herbicide') {
                g.removeItem('herbicide');
                flags.rootsCleared = true;
                SoundEngine.playBeep(860, 0.2);
                g.say('Залил дефолиант в полив! В Настоящем проход должен освободиться.');
              } else {
                g.say('Бак системы полива. Сюда можно залить химический дефолиант.');
              }
            }
          }
        ];
      }
    }
  }
};

