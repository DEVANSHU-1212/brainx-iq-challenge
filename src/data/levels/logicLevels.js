import { THEME } from '../../config/theme.js';

const dist = (x1, y1, x2, y2) => Math.hypot(x1 - x2, y1 - y2);

/**
 * Levels 1–10: Logic Puzzles (Easy -> Medium -> Hard)
 */
export const LOGIC_LEVELS = [
  {
    id: 1,
    category: 'logic',
    difficulty: 'Easy',
    type: 'drag_puzzle',
    question: 'Feed the cat please, he is hungry!',
    hint: 'The spiky wire blocks the cookie. Move the obstacle out of the way first!',
    explanation: 'You moved the barbed wire aside before feeding the cookie to the cat!',
    setup({ scene, stage, createProp, makeDraggable, onCorrect, onWrong }) {
      const centerX = scene.scale.width / 2;
      const cat = createProp({ kind: 'cat', x: centerX, y: 585, label: 'Meow... hungry!' });
      const wire = createProp({ kind: 'barbedWire', x: centerX, y: 435 });
      makeDraggable(wire, 250, 56);

      const cookieStart = { x: centerX, y: 295 };
      const cookie = createProp({ kind: 'cookie', x: cookieStart.x, y: cookieStart.y });

      const wireIsBlocking = () => {
        const dx = Math.abs(wire.x - centerX);
        const dy = wire.y - 435;
        return dx < 125 && wire.y > cookie.y - 20 && wire.y < cat.y - 10 && Math.abs(dy) < 120;
      };

      makeDraggable(cookie, 72, 72, {
        onDragEnd: () => {
          const distToCat = dist(cookie.x, cookie.y, cat.x, cat.y - 10);
          const distToWire = Math.abs(cookie.y - wire.y) < 42 && Math.abs(cookie.x - wire.x) < 130;

          if (distToWire) {
            onWrong('Ouch! That spiky wire blocks the cookie!');
            scene.tweens.add({ targets: cookie, x: cookieStart.x, y: cookieStart.y, duration: 220, ease: 'Back.easeOut' });
            return;
          }
          if (distToCat < 75 && !wireIsBlocking()) {
            cookie.setVisible(false);
            if (cat.labelObj) cat.labelObj.setText('Yum!!');
            onCorrect();
          } else if (distToCat < 75) {
            onWrong('The wire is still in the way!');
            scene.tweens.add({ targets: cookie, x: cookieStart.x, y: cookieStart.y, duration: 220, ease: 'Back.easeOut' });
          }
        },
      });

      stage.add([cat, wire, cookie]);
    },
  },
  {
    id: 2,
    category: 'logic',
    difficulty: 'Easy',
    type: 'keypad_trick',
    question: 'Can you solve it?',
    hint: 'Some blocks are hiding something! Try dragging the colored blocks aside.',
    explanation: 'Dragging the dark block revealed a hidden "2", making it 22 + 2 = 24!',
    equation: '2  +  2  =  ?',
    equationX: 213,
    equationY: 286,
    equationSize: 50,
    answer: '24',
    wrongResponses: {
      4: '4 is too obvious! Look behind the dark block!',
    },
    hiddenClues: [
      { x: 103, y: 286, text: '2', fontSize: 54, color: THEME.colors.textAccent },
      { x: 195, y: 372, text: 'nope!', fontSize: 13 },
      { x: 299, y: 372, text: 'try left!', fontSize: 13 },
    ],
    covers: [
      { kind: 'trapezoid', x: 103, y: 286, color: 0x374151 },
      { kind: 'trapezoid', x: 195, y: 372, color: 0xf472b6 },
      { kind: 'trapezoid', x: 299, y: 372, color: 0x4ade80 },
    ],
  },
  {
    id: 3,
    category: 'logic',
    difficulty: 'Easy',
    type: 'drag_puzzle',
    question: 'Turn on the TV, please!',
    hint: 'The power cord is cut in the middle! Repair the wire with tape before plugging it in.',
    explanation: 'You repaired the cut wire first and then plugged it into the wall socket!',
    setup({ scene, stage, makeDraggable, onCorrect, onWrong, onInfo }) {
      const centerX = scene.scale.width / 2;
      let wireFixed = false;

      const socket = scene.add.container(74, 285);
      const sg = scene.add.graphics();
      sg.fillStyle(0xffffff, 1);
      sg.lineStyle(2.5, THEME.colors.ink, 1);
      sg.fillRoundedRect(-24, -30, 48, 60, 8);
      sg.strokeRoundedRect(-24, -30, 48, 60, 8);
      sg.fillStyle(THEME.colors.ink, 1);
      sg.fillCircle(-8, -6, 4);
      sg.fillCircle(8, -6, 4);
      sg.fillCircle(0, 10, 3.5);
      socket.add(sg);

      const tv = scene.add.container(262, 415);
      const tvg = scene.add.graphics();
      tvg.fillStyle(0x334155, 1);
      tvg.lineStyle(3, THEME.colors.ink, 1);
      tvg.fillRoundedRect(-76, -54, 152, 108, 12);
      tvg.strokeRoundedRect(-76, -54, 152, 108, 12);
      tvg.fillStyle(0x0f172a, 1);
      tvg.fillRoundedRect(-62, -40, 124, 80, 6);
      tvg.fillStyle(0x475569, 1);
      tvg.fillRect(-26, 54, 52, 10);
      tvg.fillRect(-44, 64, 88, 8);
      tv.add(tvg);

      const tvBars = scene.add.graphics().setVisible(false);
      [0xfef08a, 0x38bdf8, 0x4ade80, 0xf472b6, 0xef4444, 0x8b5cf6].forEach((c, idx) => {
        tvBars.fillStyle(c, 1);
        tvBars.fillRect(-60 + idx * 20, -38, 20, 76);
      });
      tv.add(tvBars);

      const wireGraphics = scene.add.graphics();
      const gapPoint = { x: 146, y: 415 };

      const plugStart = { x: 90, y: 415 };
      const plug = scene.add.container(plugStart.x, plugStart.y);
      const pg = scene.add.graphics();
      pg.fillStyle(0x334155, 1);
      pg.lineStyle(2.5, THEME.colors.ink, 1);
      pg.fillRoundedRect(-14, -14, 28, 28, 6);
      pg.strokeRoundedRect(-14, -14, 28, 28, 6);
      pg.lineStyle(3, 0x64748b, 1);
      pg.beginPath();
      pg.moveTo(-14, -6);
      pg.lineTo(-24, -6);
      pg.moveTo(-14, 6);
      pg.lineTo(-24, 6);
      pg.strokePath();
      plug.add(pg);

      const redrawWire = () => {
        wireGraphics.clear();
        wireGraphics.lineStyle(4, THEME.colors.ink, 1);
        if (wireFixed) {
          wireGraphics.beginPath();
          wireGraphics.moveTo(tv.x - 76, tv.y);
          wireGraphics.lineTo(plug.x + 14, plug.y);
          wireGraphics.strokePath();
        } else {
          wireGraphics.beginPath();
          wireGraphics.moveTo(plug.x + 14, plug.y);
          wireGraphics.lineTo(gapPoint.x - 14, gapPoint.y);
          wireGraphics.strokePath();
          wireGraphics.beginPath();
          wireGraphics.moveTo(gapPoint.x + 16, gapPoint.y);
          wireGraphics.lineTo(tv.x - 76, tv.y);
          wireGraphics.strokePath();
          wireGraphics.lineStyle(2.2, THEME.colors.danger, 1);
          wireGraphics.strokeCircle(gapPoint.x, gapPoint.y, 14);
        }
      };
      redrawWire();

      const tape = scene.add.container(centerX, 585);
      const tg = scene.add.graphics();
      tg.fillStyle(THEME.colors.accentGold, 1);
      tg.lineStyle(2.8, THEME.colors.ink, 1);
      tg.fillCircle(0, 0, 28);
      tg.strokeCircle(0, 0, 28);
      tg.fillStyle(THEME.colors.paperBg, 1);
      tg.fillCircle(0, 0, 12);
      tg.strokeCircle(0, 0, 12);
      const tapeLbl = scene.add
        .text(0, 42, 'Tape', { fontFamily: THEME.fonts.display, fontSize: '13px', fontStyle: 'bold', color: THEME.colors.textSecondary })
        .setOrigin(0.5);
      tape.add([tg, tapeLbl]);

      const tryRepairWire = () => {
        if (!wireFixed && dist(tape.x, tape.y, gapPoint.x, gapPoint.y) < 58) {
          wireFixed = true;
          tape.setVisible(false);
          if (tape.input) tape.input.enabled = false;
          redrawWire();
          onInfo('Wire repaired! Now plug it into the socket!');
        }
      };

      makeDraggable(tape, 76, 76, {
        onDragMove: tryRepairWire,
        onDragEnd: tryRepairWire,
      });

      makeDraggable(plug, 64, 64, {
        onDragMove: () => redrawWire(),
        onDragEnd: () => {
          if (dist(plug.x, plug.y, socket.x, socket.y) < 60) {
            if (!wireFixed) {
              onWrong('Bzzzt! The power cord is broken in the middle!');
              scene.tweens.add({
                targets: plug,
                x: plugStart.x,
                y: plugStart.y,
                duration: 220,
                onUpdate: () => redrawWire(),
              });
            } else {
              plug.x = socket.x + 8;
              plug.y = socket.y;
              redrawWire();
              tvBars.setVisible(true);
              onCorrect();
            }
          }
        },
      });

      stage.add([socket, tv, wireGraphics, plug, tape]);
    },
  },
  {
    id: 4,
    category: 'logic',
    difficulty: 'Easy',
    type: 'drag_puzzle',
    question: "Stop the baby's crying, Please!",
    hint: 'Milk and the rattle will not calm the baby. Drag the TOY BOX lid off to check inside!',
    explanation: 'You opened the Toy Box lid to find the hidden pacifier for the baby!',
    setup({ scene, stage, createProp, makeDraggable, onCorrect, onWrong, onInfo }) {
      const { width } = scene.scale;
      const centerX = width / 2;
      let lidOpened = false;

      const baby = createProp({ kind: 'baby', x: centerX, y: 348 });

      const pacifier = createProp({ kind: 'pacifier', x: centerX, y: 580 });
      pacifier.setVisible(false);
      makeDraggable(pacifier, 68, 68, {
        onDragEnd: () => {
          if (lidOpened && dist(pacifier.x, pacifier.y, baby.x, baby.y + 18) < 70) {
            baby.calmDown();
            pacifier.x = baby.x;
            pacifier.y = baby.y + 22;
            onCorrect();
          }
        },
      });
      if (pacifier.input) pacifier.input.enabled = false;

      const toyBox = createProp({ kind: 'toyBox', x: centerX, y: 588, color: THEME.colors.accentPurple });
      const lidStart = { x: centerX, y: 556 };
      const boxLid = createProp({ kind: 'boxLid', x: lidStart.x, y: lidStart.y });
      boxLid.add(
        scene.add
          .text(0, -1, 'TOY BOX', { fontFamily: THEME.fonts.display, fontSize: '12px', fontStyle: 'bold', color: THEME.colors.textPrimary })
          .setOrigin(0.5)
      );

      const checkLidOpen = () => {
        if (!lidOpened && dist(boxLid.x, boxLid.y, lidStart.x, lidStart.y) > 42) {
          lidOpened = true;
          pacifier.setVisible(true);
          if (pacifier.input) pacifier.input.enabled = true;
          stage.bringToTop(pacifier);
          scene.tweens.add({ targets: pacifier, y: 545, duration: 200, ease: 'Back.easeOut' });
          onInfo('You found a pacifier inside!');
        }
      };

      makeDraggable(boxLid, 126, 58, {
        onDragMove: checkLidOpen,
        onDragEnd: checkLidOpen,
      });

      const bottleStart = { x: 84, y: 572 };
      const bottle = createProp({ kind: 'bottle', x: bottleStart.x, y: bottleStart.y });
      makeDraggable(bottle, 58, 78, {
        onDragEnd: () => {
          if (dist(bottle.x, bottle.y, baby.x, baby.y) < 76) {
            onWrong('Baby is not hungry! Still crying!');
            scene.tweens.add({ targets: bottle, x: bottleStart.x, y: bottleStart.y, duration: 220 });
          }
        },
      });

      const rattleStart = { x: width - 84, y: 572 };
      const rattle = createProp({ kind: 'rattle', x: rattleStart.x, y: rattleStart.y });
      makeDraggable(rattle, 58, 78, {
        onDragEnd: () => {
          if (dist(rattle.x, rattle.y, baby.x, baby.y) < 76) {
            onWrong('Too noisy! The baby cries even louder!');
            scene.tweens.add({ targets: rattle, x: rattleStart.x, y: rattleStart.y, duration: 220 });
          }
        },
      });

      stage.add([baby, toyBox, pacifier, boxLid, bottle, rattle]);
    },
  },
  {
    id: 5,
    category: 'logic',
    difficulty: 'Medium',
    type: 'drag_puzzle',
    question: 'Burn everything!',
    hint: 'Burn the shelf, sofa, clothes — AND look up at the word "everything" in the question!',
    explanation: 'Think beyond the obvious! "Burn everything" meant burning the word "everything" too!',
    setup({ scene, stage, makeDraggable, onCorrect, onInfo }) {
      const centerX = scene.scale.width / 2;
      const burned = new Set();
      const targets = [];

      const checkWin = () => {
        if (burned.size === 4) {
          if (scene.questionText) scene.questionText.setColor('#64748b');
          onCorrect();
        } else if (burned.size === 3 && !burned.has('text')) {
          onInfo('3/4 burned... Look up! Burn EVERYTHING!');
        } else {
          onInfo(`Burned ${burned.size} / 4`);
        }
      };

      const makeBurnTarget = (key, x, y, w, h, drawFn) => {
        const c = scene.add.container(x, y);
        const g = scene.add.graphics();
        drawFn(g, false);
        c.add(g);
        c.hitRadius = Math.max(w, h) * 0.55;
        c.ignite = () => {
          if (burned.has(key)) return;
          burned.add(key);
          g.clear();
          drawFn(g, true);
          const fire = scene.add.text(0, -10, '🔥', { fontSize: '26px' }).setOrigin(0.5);
          c.add(fire);
          scene.tweens.add({ targets: fire, y: -22, alpha: 0.75, duration: 350, yoyo: true, repeat: -1 });
          checkWin();
        };
        targets.push(c);
        return c;
      };

      const shelf = makeBurnTarget('shelf', 124, 342, 130, 40, (g, b) => {
        g.fillStyle(b ? 0x334155 : 0xd97706, 1);
        g.lineStyle(2.8, THEME.colors.ink, 1);
        g.fillRoundedRect(-64, -10, 128, 20, 6);
        g.strokeRoundedRect(-64, -10, 128, 20, 6);
      });

      const sofa = makeBurnTarget('sofa', 132, 558, 150, 90, (g, b) => {
        g.fillStyle(b ? 0x1e293b : THEME.colors.accentGold, 1);
        g.lineStyle(3, THEME.colors.ink, 1);
        g.fillRoundedRect(-72, -32, 144, 62, 14);
        g.strokeRoundedRect(-72, -32, 144, 62, 14);
        g.fillStyle(b ? 0x475569 : THEME.colors.accentBlue, 1);
        g.fillRoundedRect(-22, -24, 44, 34, 8);
        g.strokeRoundedRect(-22, -24, 44, 34, 8);
      });

      const clothes = makeBurnTarget('clothes', 286, 562, 86, 68, (g, b) => {
        const cols = b ? [0x334155, 0x1e293b, 0x475569] : [0x60a5fa, 0xf472b6, 0x4ade80];
        g.lineStyle(2.5, THEME.colors.ink, 1);
        cols.forEach((col, idx) => {
          g.fillStyle(col, 1);
          g.fillRoundedRect(-36, 10 - idx * 18, 72, 16, 6);
          g.strokeRoundedRect(-36, 10 - idx * 18, 72, 16, 6);
        });
      });

      const textHit = makeBurnTarget('text', centerX, 168, 180, 44, (g, b) => {
        if (b) {
          g.fillStyle(0x1e293b, 0.25);
          g.fillRoundedRect(-96, -18, 192, 36, 12);
        }
      });

      const torch = scene.add.container(286, 336);
      const tg = scene.add.graphics();
      tg.fillStyle(0x92400e, 1);
      tg.lineStyle(2.8, THEME.colors.ink, 1);
      tg.fillRoundedRect(-9, -6, 18, 56, 6);
      tg.strokeRoundedRect(-9, -6, 18, 56, 6);
      tg.fillStyle(THEME.colors.accentOrange, 1);
      tg.fillCircle(0, -20, 18);
      tg.strokeCircle(0, -20, 18);
      tg.fillStyle(THEME.colors.accentGold, 1);
      tg.fillCircle(0, -18, 9);
      torch.add([
        tg,
        scene.add
          .text(0, 64, 'Drag Torch', { fontFamily: THEME.fonts.display, fontSize: '12px', fontStyle: 'bold', color: THEME.colors.textSecondary })
          .setOrigin(0.5),
      ]);

      makeDraggable(torch, 64, 110, {
        onDragMove: () => {
          targets.forEach((t) => {
            if (dist(torch.x, torch.y - 20, t.x, t.y) < t.hitRadius) t.ignite();
          });
        },
      });

      stage.add([shelf, sofa, clothes, textHit, torch]);
    },
  },
  {
    id: 6,
    category: 'logic',
    difficulty: 'Medium',
    type: 'drag_puzzle',
    question: 'Light the frozen candle!',
    hint: 'The torch is frozen inside an ice block. Use the Sun to melt the ice first!',
    explanation: 'You melted the ice block with the Sun, freeing the torch to light the candle!',
    setup({ scene, stage, createProp, makeDraggable, onCorrect, onWrong, onInfo }) {
      let iceMelted = false;

      const candle = createProp({ kind: 'candle', x: 105, y: 510, variant: 'unlit' });
      const torch = scene.add.container(285, 510);
      const tg = scene.add.graphics();
      tg.fillStyle(0x92400e, 1);
      tg.lineStyle(2.8, THEME.colors.ink, 1);
      tg.fillRoundedRect(-8, -6, 16, 48, 6);
      tg.strokeRoundedRect(-8, -6, 16, 48, 6);
      tg.fillStyle(THEME.colors.accentOrange, 1);
      tg.fillCircle(0, -18, 16);
      tg.strokeCircle(0, -18, 16);
      torch.add(tg);

      const ice = createProp({ kind: 'ice', x: 285, y: 505, scale: 1.25 });
      const sun = createProp({ kind: 'sun', x: 195, y: 295 });

      makeDraggable(sun, 86, 86, {
        onDragMove: () => {
          if (!iceMelted && dist(sun.x, sun.y, ice.x, ice.y) < 62) {
            iceMelted = true;
            ice.setVisible(false);
            onInfo('Ice melted! Now drag the torch to the candle!');
          }
        },
      });

      makeDraggable(torch, 60, 90, {
        onDragStart: () => {
          if (!iceMelted) {
            onWrong('The torch is frozen inside ice!');
          }
        },
        onDragMove: () => {
          if (!iceMelted) {
            torch.x = 285;
            torch.y = 510;
            return;
          }
          if (dist(torch.x, torch.y - 18, candle.x, candle.y - 30) < 55) {
            candle.setVisible(false);
            const litCandle = createProp({ kind: 'candle', x: 105, y: 510, variant: 'lit' });
            stage.add(litCandle);
            onCorrect();
          }
        },
      });

      stage.add([candle, torch, ice, sun]);
    },
  },
  {
    id: 7,
    category: 'logic',
    difficulty: 'Medium',
    type: 'drag_puzzle',
    question: 'Unlock the golden lock!',
    hint: 'The key is stuck high inside the storm cloud! Pull it down with the Magnet.',
    explanation: 'Metal sticks to magnets! You pulled the key out of the cloud and unlocked the lock.',
    setup({ scene, stage, createProp, makeDraggable, onCorrect, onInfo }) {
      let keyFreed = false;

      const lock = createProp({ kind: 'lock', x: 110, y: 545, variant: 'closed' });
      const key = createProp({ kind: 'key', x: 275, y: 295 });
      const cloud = createProp({ kind: 'cloud', x: 275, y: 295, scale: 1.3, variant: 'dark' });
      const magnet = createProp({ kind: 'magnet', x: 275, y: 550 });

      makeDraggable(magnet, 76, 76, {
        onDragMove: () => {
          if (!keyFreed && dist(magnet.x, magnet.y, cloud.x, cloud.y) < 70) {
            keyFreed = true;
            key.x = 200;
            key.y = 415;
            stage.bringToTop(key);
            onInfo('Key pulled out! Drag the key to the lock!');
          }
        },
      });

      makeDraggable(key, 66, 40, {
        onDragStart: () => {
          if (!keyFreed) {
            onWrong('The key is stuck in the storm cloud! Pull it down with the Magnet!');
          }
        },
        onDragMove: () => {
          if (!keyFreed) {
            key.x = 275;
            key.y = 295;
            return;
          }
          if (dist(key.x, key.y, lock.x, lock.y) < 55) {
            lock.setVisible(false);
            stage.add(createProp({ kind: 'lock', x: 110, y: 545, variant: 'open' }));
            onCorrect();
          }
        },
      });

      stage.add([lock, key, cloud, magnet]);
    },
  },
  {
    id: 8,
    category: 'logic',
    difficulty: 'Medium',
    type: 'choice_trick',
    question: 'In a race, you overtake the person in 2nd place. What place are you in now?',
    hint: 'You passed the runner who WAS 2nd—did you pass 1st place yet?',
    explanation: 'You took the 2nd runner’s spot, so you are now in 2nd Place (1st is still ahead)!',
    startY: 320,
    options: [
      { label: '1st Place', correct: false, color: THEME.colors.accentGold, wrongMessage: 'Did you pass 1st place? Think again!' },
      { label: '2nd Place', correct: true, color: THEME.colors.accentPurple },
      { label: '3rd Place', correct: false, color: THEME.colors.accentBlue, wrongMessage: 'You overtook 2nd place, not stayed behind!' },
      { label: 'Last Place', correct: false, color: THEME.colors.accentPink, wrongMessage: 'Nope! Read carefully.' },
    ],
  },
  {
    id: 9,
    category: 'logic',
    difficulty: 'Hard',
    type: 'drag_puzzle',
    question: 'Help the red car cross the broken bridge!',
    hint: 'The wooden plank is too short! What else on the page can fill the big gap?',
    explanation: 'The dark heavy block fits the gap! Use anything on the page to solve the problem.',
    setup({ scene, stage, createProp, makeDraggable, onCorrect, onWrong }) {
      let gapFilled = false;
      const road = scene.add.graphics();
      road.fillStyle(0x475569, 1);
      road.lineStyle(2.8, THEME.colors.ink, 1);
      road.fillRect(36, 470, 110, 24);
      road.strokeRect(36, 470, 110, 24);
      road.fillRect(244, 470, 110, 24);
      road.strokeRect(244, 470, 110, 24);

      const finishFlag = createProp({ kind: 'star', x: 318, y: 425, scale: 0.7 });
      const carStart = { x: 78, y: 448 };
      const car = createProp({ kind: 'car', x: carStart.x, y: carStart.y });
      const plankStart = { x: 120, y: 580 };
      const plank = createProp({ kind: 'plank', x: plankStart.x, y: plankStart.y, scale: 0.7 });
      const darkBlock = createProp({ kind: 'square', x: 270, y: 310, color: 0x334155, scale: 1.5 });

      const gapCenter = { x: 195, y: 482 };

      makeDraggable(plank, 80, 36, {
        onDragEnd: () => {
          if (dist(plank.x, plank.y, gapCenter.x, gapCenter.y) < 60) {
            onWrong('Too short! The wooden plank falls into the river!');
            scene.tweens.add({ targets: plank, x: plankStart.x, y: plankStart.y, duration: 220 });
          }
        },
      });

      makeDraggable(darkBlock, 86, 86, {
        onDragEnd: () => {
          if (dist(darkBlock.x, darkBlock.y, gapCenter.x, gapCenter.y) < 60) {
            gapFilled = true;
            darkBlock.x = gapCenter.x;
            darkBlock.y = 482;
          }
        },
      });

      makeDraggable(car, 76, 52, {
        onDragEnd: () => {
          if (car.x > 140 && car.x < 245 && !gapFilled) {
            onWrong('Splash! Fix the bridge gap first!');
            scene.tweens.add({ targets: car, x: carStart.x, y: carStart.y, duration: 220 });
            return;
          }
          if (gapFilled && dist(car.x, car.y, finishFlag.x, finishFlag.y + 20) < 65) {
            onCorrect();
          }
        },
      });

      stage.add([road, finishFlag, plank, darkBlock, car]);
    },
  },
  {
    id: 10,
    category: 'logic',
    difficulty: 'Hard',
    type: 'observation_pick',
    question: 'Tap the shapes from SMALLEST to LARGEST visual size! (Ignore the numbers!)',
    hint: 'Do not read the numbers inside—compare their actual physical size on screen!',
    explanation: 'The tiny "999" circle was smallest, then "50", then "2", and huge "1000" was largest!',
    sequence: ['tiny', 'small', 'medium', 'large'],
    items: [
      { id: 'large', kind: 'star', x: 280, y: 525, scale: 1.85, color: THEME.colors.accentGold, label: '1000', hitW: 105, hitH: 105 },
      { id: 'tiny', kind: 'circle', x: 96, y: 330, scale: 0.72, color: THEME.colors.accentPink, label: '999', fontSize: 13, hitW: 54, hitH: 54 },
      { id: 'medium', kind: 'triangle', x: 108, y: 520, scale: 1.45, color: THEME.colors.accentBlue, label: '2', hitW: 85, hitH: 85 },
      { id: 'small', kind: 'square', x: 274, y: 330, scale: 1.05, color: THEME.colors.accentPurple, label: '50', hitW: 64, hitH: 64 },
    ],
  },
];
