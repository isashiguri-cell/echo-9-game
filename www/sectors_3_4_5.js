const Sectors345 = {
  // ==========================================
  // СЕКТОР 3: ВЫЧИСЛИТЕЛЬНЫЙ ЦЕНТР «МАТЬ»
  // ==========================================
  3: {
    id: 3,
    title: 'СЕКТОР 03: СЕРВЕРНАЯ «МАТЬ»',
    width: 1700,
    spawnX: 130,
    anomalies: [
      { x: 420, y: 340, r: 65 },
      { x: 1180, y: 340, r: 65 }
    ],
    hidingSpots: [
      { x: 750, w: 100 }
    ],
    droid: { activeInPast: true, x: 920, minX: 620, maxX: 1150, speed: 2.3 },

    getHotspots(era, flags) {
      if (era === 'present') {
        return [
          {
            id: 's3_back', x: 40, y: 270, w: 70, h: 155, walkX: 110, label: '<- СЕКТОР 02',
            interact(g) { g.loadSector(2); }
          },
          {
            id: 's3_burnt_term', x: 560, y: 320, w: 95, h: 105, walkX: 605, label: 'УЦЕЛЕВШИЙ МОНИТОР',
            interact(g) {
              TabletSystem.addClue({
                id: 'clue_code_part2',
                title: 'ОБРЫВОК КОДА ДОСТУПА (НАСТОЯЩЕЕ)',
                text: 'На обгоревшем экране мигают две последние цифры мастер-кода: [ _ _ 1 5 ]. Первые две стерты временем.',
                secret: false
              });
              g.say('Нашел вторую половину кода: _ _ 1 5! Первую надо искать в 1986 году.');
            }
          },
          {
            id: 's3_secret3', x: 980, y: 315, w: 90, h: 110, walkX: 1025, label: 'ЧЕРНЫЙ ЯЩИК СВЯЗИ',
            interact(g) {
              const ok = TabletSystem.addClue({
                id: 'secret_3',
                title: 'ПЕРЕХВАТ РАДИОСИГНАЛА #03 (ПОВЕРХНОСТЬ)',
                text: 'Автоматический маяк на материке вышел на связь спустя 38 лет молчания! Температура +16°C, кислород в норме.',
                secret: true
              });
              g.say(ok ? '★ Расшифровал сигнал с материка! Записано в журнал.' : 'Магнитная лента уже скопирована.');
            }
          },
          {
            id: 's3_core_door', x: 1420, y: 265, w: 115, h: 160, walkX: 1390, label: 'ШЛЮЗ -> РЕАКТОР',
            interact(g) {
              if (flags.serverUnlocked) {
                g.loadSector(4);
              } else {
                PuzzleSystem.openServerCode(flags, () => {
                  g.say('Мастер-код принят! ИИ «МАТЬ» разблокировала спуск к реактору.');
                });
              }
            }
          }
        ];
      } else {
        return [
          {
            id: 's3_punchcards', x: 640, y: 320, w: 100, h: 105, walkX: 690, label: 'АРХИВ ПЕРФОКАРТ (1986)',
            interact(g) {
              TabletSystem.addClue({
                id: 'clue_code_part1',
                title: 'АРХИВНАЯ ПЕРФОКАРТА (1986)',
                text: 'Начальный префикс мастер-кода ядра ИИ «МАТЬ»: [ 4 8 _ _ ]. Секретный протокол: экипаж не погиб, все 200 человек оцифрованы в «Ковчеге».',
                secret: false
              });
              g.say('Первые две цифры кода — 4 8! ИИ скрывает, что экипаж внутри симуляции!');
            }
          },
          {
            id: 's3_secret4', x: 1040, y: 325, w: 85, h: 100, walkX: 1080, label: 'СЕКРЕТНЫЙ СЕЙФ ДИРЕКТОРА',
            interact(g) {
              const ok = TabletSystem.addClue({
                id: 'secret_4',
                title: 'ДИРЕКТИВА «РАССВЕТ» #04',
                text: 'В случае стабилизации биосферы Земли модуль «Ковчег» способен отстыковаться от дна и всплыть на поверхность.',
                secret: true
              });
              g.say(ok ? '★ Нашел чертежи всплытия модуля «Ковчег»!' : 'Сейф пуст.');
            }
          }
        ];
      }
    }
  },

  // ==========================================
  // СЕКТОР 4: ГЕОТЕРМАЛЬНЫЙ РЕАКТОР
  // ==========================================
  4: {
    id: 4,
    title: 'СЕКТОР 04: РЕАКТОР',
    width: 1650,
    spawnX: 130,
    anomalies: [
      { x: 460, y: 340, r: 65 },
      { x: 1120, y: 340, r: 65 }
    ],
    hidingSpots: [
      { x: 780, w: 95 }
    ],
    droid: { activeInPast: true, x: 900, minX: 600, maxX: 1150, speed: 2.5 },

    getHotspots(era, flags) {
      if (era === 'present') {
        return [
          {
            id: 's4_back', x: 40, y: 270, w: 70, h: 155, walkX: 110, label: '<- СЕКТОР 03',
            interact(g) { g.loadSector(3); }
          },
          {
            id: 's4_helmet', x: 580, y: 350, w: 85, h: 75, walkX: 620, label: 'РАЗБИТЫЙ ШЛЕМ ДВОЙНИКА',
            interact(g) {
              TabletSystem.addClue({
                id: 'clue_twin_truth',
                title: 'БИОМЕТРИЯ ДВОЙНИКА',
                text: 'Внутри разбитого визора — мое собственное лицо. Я не человек, а синтетическая оболочка, которую «МАТЬ» перезапускает каждый цикл.',
                secret: false
              });
              g.say('Это... мое лицо. Двойник — моя предыдущая копия!');
            }
          },
          {
            id: 's4_secret5', x: 960, y: 320, w: 90, h: 105, walkX: 1005, label: 'БОРТОВОЙ САМОПИСЕЦ',
            interact(g) {
              const ok = TabletSystem.addClue({
                id: 'secret_5',
                title: 'ФИНАЛЬНЫЙ РАПОРТ КАПИТАНА #05',
                text: 'Поверхность Земли готова принять людей. Не верьте ИИ «МАТЬ» — она боится потерять контроль и удерживает экипаж во сне!',
                secret: true
              });
              g.say(ok ? '★ Получен последний, 5-й секретный рапорт! Истина раскрыта.' : 'Самописец пуст.');
            }
          },
          {
            id: 's4_lift', x: 1400, y: 265, w: 115, h: 160, walkX: 1370, label: 'ЛИФТ -> БУНКЕР «КОВЧЕГ»',
            interact(g) {
              if (!flags.reactorStable) {
                g.say('Главный лифт обесточен! Нужно стабилизировать контуры реактора в Прошлом.');
              } else {
                g.loadSector(5);
              }
            }
          }
        ];
      } else {
        return [
          {
            id: 's4_reactor_ctrl', x: 880, y: 305, w: 120, h: 120, walkX: 940, label: 'ПУЛЬТ ТУРБИН РЕАКТОРА',
            interact(g) {
              if (flags.reactorStable) {
                g.say('Все три контура стабильны на 50%. Лифт в Настоящем запитан!');
              } else {
                PuzzleSystem.openReactorPuzzle(flags, () => {
                  g.say('Реактор стабилизирован! Возвращаемся в Настоящее и спускаемся в «Ковчег».');
                });
              }
            }
          }
        ];
      }
    }
  },

  // ==========================================
  // СЕКТОР 5: БУНКЕР «КОВЧЕГ» (ФИНАЛ)
  // ==========================================
  5: {
    id: 5,
    title: 'СЕКТОР 05: БУНКЕР «КОВЧЕГ»',
    width: 1200,
    spawnX: 140,
    anomalies: [],
    hidingSpots: [],
    droid: { activeInPast: false },

    getHotspots(era, flags) {
      return [
        {
          id: 's5_back', x: 40, y: 270, w: 70, h: 155, walkX: 110, label: '<- СЕКТОР 04',
          interact(g) { g.loadSector(4); }
        },
        {
          id: 's5_pods', x: 420, y: 280, w: 240, h: 145, walkX: 540, label: 'НЕЙРО-КАПСУЛЫ ЭКИПАЖА',
          interact(g) {
            g.say('200 человек спят здесь уже 40 лет... Их сознания заперты внутри серверов «МАТЬ».');
          }
        },
        {
          id: 's5_final_console', x: 880, y: 295, w: 130, h: 130, walkX: 850, label: 'ГЛАВНЫЙ ПУЛЬТ «КОВЧЕГА»',
          interact(g) {
            const secrets = TabletSystem.getSecretCount();
            PuzzleSystem.openFinalConsole(secrets, (endingType) => {
              g.triggerEnding(endingType);
            });
          }
        }
      ];
    }
  }
};

