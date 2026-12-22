import Phaser from 'phaser';
import { THEME } from '../config/theme.js';
import { createButton, createCircleIconButton } from '../ui/Button.js';
import { DoodleFactory } from './DoodleFactory.js';
import { evaluateKeypadAnswer, evaluateObservationSelection } from './PuzzleRules.js';

export { evaluateKeypadAnswer, evaluateObservationSelection };

/**
 * Unified data-driven Puzzle Engine for BRAINX - IQ CHALLENGE.
 * Supports: drag_puzzle, keypad_trick, hidden_find, observation_pick, multi_tap, choice_trick.
 */
export class PuzzleEngine {
  /**
   * @param {Phaser.Scene} scene
   * @param {Phaser.GameObjects.Container} stageContainer
   * @param {object} callbacks - { onCorrect, onWrong, onInfo }
   */
  constructor(scene, stageContainer, callbacks) {
    this.scene = scene;
    this.stage = stageContainer;
    this.callbacks = callbacks;
    this.isResolved = false;
    this.setupDragHandlers();
  }

  setupDragHandlers() {
    const onDragStart = (_pointer, gameObject) => {
      if (this.isResolved) return;
      if (gameObject.parentContainer === this.stage) {
        this.stage.bringToTop(gameObject);
      }
      if (gameObject.onDragStart) gameObject.onDragStart();
    };

    const onDrag = (_pointer, gameObject, dragX, dragY) => {
      if (this.isResolved) return;
      gameObject.x = Phaser.Math.Clamp(dragX, 46, 344);
      gameObject.y = Phaser.Math.Clamp(dragY, 130, 685);
      if (gameObject.onDragMove) gameObject.onDragMove();
    };

    const onDragEnd = (_pointer, gameObject) => {
      if (this.isResolved) return;
      if (gameObject.onDragEnd) gameObject.onDragEnd();
    };

    this.scene.input.on('dragstart', onDragStart);
    this.scene.input.on('drag', onDrag);
    this.scene.input.on('dragend', onDragEnd);

    this.scene.events.once('shutdown', () => {
      this.scene.input.off('dragstart', onDragStart);
      this.scene.input.off('drag', onDrag);
      this.scene.input.off('dragend', onDragEnd);
    });
  }

  makeDraggable(gameObject, w, h, callbacks = {}) {
    gameObject.setSize(w, h);
    gameObject.setInteractive({ draggable: true, useHandCursor: true });
    this.scene.input.setDraggable(gameObject);
    gameObject._puzzleEngine = this;
    gameObject.onDragStart = callbacks.onDragStart;
    gameObject.onDragMove = callbacks.onDragMove;
    gameObject.onDragEnd = callbacks.onDragEnd;
    return gameObject;
  }

  triggerCorrect() {
    if (this.isResolved) return;
    this.isResolved = true;
    this.callbacks.onCorrect();
  }

  triggerWrong(msg) {
    if (this.isResolved) return;
    this.callbacks.onWrong(msg);
  }

  triggerInfo(msg) {
    if (this.isResolved || !this.callbacks.onInfo) return;
    this.callbacks.onInfo(msg);
  }

  render(puzzle) {
    this.isResolved = false;
    this.stage.removeAll(true);

    switch (puzzle.type) {
      case 'drag_puzzle':
        this.renderDragPuzzle(puzzle);
        break;
      case 'keypad_trick':
        this.renderKeypadTrick(puzzle);
        break;
      case 'hidden_find':
        this.renderHiddenFind(puzzle);
        break;
      case 'observation_pick':
        this.renderObservationPick(puzzle);
        break;
      case 'multi_tap':
        this.renderMultiTap(puzzle);
        break;
      case 'choice_trick':
      default:
        this.renderChoiceTrick(puzzle);
        break;
    }
  }

  renderDragPuzzle(puzzle) {
    if (typeof puzzle.setup === 'function') {
      puzzle.setup({
        scene: this.scene,
        stage: this.stage,
        distance: (x1, y1, x2, y2) => Math.hypot(x1 - x2, y1 - y2),
        createProp: (spec) => DoodleFactory.createProp(this.scene, spec),
        makeDraggable: (obj, w, h, cbs) => this.makeDraggable(obj, w, h, cbs),
        onCorrect: () => this.triggerCorrect(),
        onWrong: (msg) => this.triggerWrong(msg),
        onInfo: (msg) => this.triggerInfo(msg),
      });
    }
  }

  renderKeypadTrick(puzzle) {
    const centerX = this.scene.scale.width / 2;

    if (Array.isArray(puzzle.props)) {
      puzzle.props.forEach((p) => {
        const obj = DoodleFactory.createProp(this.scene, p);
        this.stage.add(obj);
      });
    }

    if (Array.isArray(puzzle.hiddenClues)) {
      puzzle.hiddenClues.forEach((clue) => {
        const txt = this.scene.add
          .text(clue.x, clue.y, clue.text, {
            fontFamily: THEME.fonts.display,
            fontSize: `${clue.fontSize || 20}px`,
            fontStyle: 'bold',
            color: clue.color || THEME.colors.textMuted,
          })
          .setOrigin(0.5);
        this.stage.add(txt);
      });
    }

    if (puzzle.equation) {
      const eq = this.scene.add
        .text(puzzle.equationX ?? centerX, puzzle.equationY ?? 295, puzzle.equation, {
          fontFamily: THEME.fonts.display,
          fontSize: `${puzzle.equationSize || 44}px`,
          fontStyle: 'bold',
          color: THEME.colors.textPrimary,
          align: 'center',
          wordWrap: { width: 310 },
        })
        .setOrigin(0.5);
      this.stage.add(eq);
    }

    if (Array.isArray(puzzle.covers)) {
      puzzle.covers.forEach((cov) => {
        const obj = DoodleFactory.createProp(this.scene, cov);
        this.makeDraggable(obj, cov.hitW || 68, cov.hitH || 60);
        this.stage.add(obj);
      });
    }

    let entered = '';
    const inputY = 466;
    const pill = this.scene.add.graphics();
    pill.fillStyle(0xffffff, 1);
    pill.lineStyle(2.8, THEME.colors.ink, 1);
    pill.fillRoundedRect(centerX - 66, inputY - 24, 132, 48, 24);
    pill.strokeRoundedRect(centerX - 66, inputY - 24, 132, 48, 24);

    const inputText = this.scene.add
      .text(centerX, inputY, '', {
        fontFamily: THEME.fonts.display,
        fontSize: '26px',
        fontStyle: 'bold',
        color: THEME.colors.textPrimary,
      })
      .setOrigin(0.5);

    const clearBtn = createCircleIconButton(this.scene, {
      x: centerX - 108,
      y: inputY,
      radius: 22,
      color: THEME.colors.danger,
      icon: '✗',
      fontSize: 20,
      onClick: () => {
        entered = '';
        inputText.setText('');
      },
    });

    const submitBtn = createCircleIconButton(this.scene, {
      x: centerX + 108,
      y: inputY,
      radius: 22,
      color: THEME.colors.success,
      icon: '✓',
      fontSize: 21,
      onClick: () => {
        const res = evaluateKeypadAnswer(puzzle, entered);
        if (res.correct) {
          this.triggerCorrect();
        } else {
          this.triggerWrong(res.message);
        }
      },
    });

    this.stage.add([pill, inputText, clearBtn, submitBtn]);

    for (let n = 0; n <= 9; n++) {
      const row = Math.floor(n / 5);
      const col = n % 5;
      const key = createCircleIconButton(this.scene, {
        x: centerX - 116 + col * 58,
        y: 548 + row * 62,
        radius: 23,
        color: THEME.colors.keyGrey,
        icon: `${n}`,
        fontSize: 19,
        onClick: () => {
          if (entered.length < 5) {
            entered += `${n}`;
            inputText.setText(entered);
          }
        },
      });
      this.stage.add(key);
    }
  }

  renderHiddenFind(puzzle) {
    const found = new Set();
    const total = puzzle.targets.length;

    if (Array.isArray(puzzle.props)) {
      puzzle.props.forEach((p) => {
        this.stage.add(DoodleFactory.createProp(this.scene, p));
      });
    }

    puzzle.targets.forEach((t, idx) => {
      const id = t.id || `target-${idx}`;
      const prop = DoodleFactory.createProp(this.scene, t);
      prop.setSize(t.hitW || 64, t.hitH || 64);
      prop.setInteractive({ useHandCursor: true });

      prop.on('pointerup', () => {
        if (this.isResolved || found.has(id)) return;
        found.add(id);

        const ring = this.scene.add.circle(0, 0, 26, THEME.colors.success, 0.35);
        ring.setStrokeStyle(3, THEME.colors.successDark, 1);
        prop.add(ring);

        if (found.size >= total) {
          this.triggerCorrect();
        } else {
          this.triggerInfo(`Found ${found.size} / ${total}!`);
        }
      });

      this.stage.add(prop);
    });

    if (Array.isArray(puzzle.covers)) {
      puzzle.covers.forEach((cov) => {
        const obj = DoodleFactory.createProp(this.scene, cov);
        this.makeDraggable(obj, cov.hitW || 96, cov.hitH || 96);
        this.stage.add(obj);
      });
    }

    if (Array.isArray(puzzle.decoys)) {
      puzzle.decoys.forEach((d) => {
        if (d.asButton) {
          const btn = createButton(this.scene, {
            x: d.x,
            y: d.y,
            width: d.width || 90,
            height: d.height || 54,
            radius: 16,
            label: d.label,
            fontSize: 15,
            color: d.color || THEME.colors.accentBlue,
            shadowColor: THEME.colors.ink,
            onClick: () => this.triggerWrong(d.wrongMessage || `Not the target!`),
          });
          this.stage.add(btn);
        } else {
          const obj = DoodleFactory.createProp(this.scene, d);
          obj.setSize(d.hitW || 64, d.hitH || 64);
          obj.setInteractive({ useHandCursor: true });
          obj.on('pointerup', () => this.triggerWrong(d.wrongMessage || 'Look closer!'));
          this.stage.add(obj);
        }
      });
    }
  }

  renderObservationPick(puzzle) {
    let selectedIds = [];
    const badges = [];

    if (Array.isArray(puzzle.props)) {
      puzzle.props.forEach((p) => {
        this.stage.add(DoodleFactory.createProp(this.scene, p));
      });
    }

    (puzzle.items || []).forEach((item) => {
      const obj = DoodleFactory.createProp(this.scene, item);
      obj.setSize(item.hitW || 72, item.hitH || 72);
      obj.setInteractive({ useHandCursor: true });

      obj.on('pointerdown', () => {
        this.scene.tweens.add({ targets: obj, scale: (item.scale || 1) * 0.92, duration: 70 });
      });

      obj.on('pointerup', () => {
        this.scene.tweens.add({ targets: obj, scale: item.scale || 1, duration: 100 });
        if (this.isResolved) return;

        if (!Array.isArray(puzzle.sequence) && selectedIds.includes(item.id)) return;

        selectedIds.push(item.id);
        const res = evaluateObservationSelection(puzzle, selectedIds);

        if (res.status === 'wrong') {
          selectedIds = [];
          badges.forEach((b) => b.destroy());
          badges.length = 0;
          this.triggerWrong(item.wrongMessage || res.message);
          return;
        }

        const mark = this.scene.add.circle(0, 0, 28, THEME.colors.success, 0.28);
        mark.setStrokeStyle(3, THEME.colors.successDark, 1);
        obj.add(mark);
        badges.push(mark);

        if (res.status === 'complete') {
          this.triggerCorrect();
        } else {
          this.triggerInfo(`${res.count} / ${res.total} selected`);
        }
      });

      this.stage.add(obj);
    });
    if (Array.isArray(puzzle.covers)) {
      puzzle.covers.forEach((cov) => {
        const obj = DoodleFactory.createProp(this.scene, cov);
        this.makeDraggable(obj, cov.hitW || 90, cov.hitH || 90);
        this.stage.add(obj);
      });
    }
  }

  renderMultiTap(puzzle) {
    let taps = 0;
    const centerX = this.scene.scale.width / 2;

    if (Array.isArray(puzzle.props)) {
      puzzle.props.forEach((p) => {
        this.stage.add(DoodleFactory.createProp(this.scene, p));
      });
    }

    const target = DoodleFactory.createProp(this.scene, puzzle.target);
    target.setSize(puzzle.target.hitW || 110, puzzle.target.hitH || 110);
    target.setInteractive({ useHandCursor: true });

    const counterTxt = this.scene.add
      .text(centerX, 620, puzzle.promptHint || 'Keep tapping or look closely!', {
        fontFamily: THEME.fonts.display,
        fontSize: '14px',
        fontStyle: 'bold',
        color: THEME.colors.textSecondary,
      })
      .setOrigin(0.5);

    target.on('pointerdown', () => {
      if (this.isResolved) return;
      this.scene.tweens.add({
        targets: target,
        scale: (puzzle.target.scale || 1) * 0.9,
        duration: 60,
        yoyo: true,
      });
      taps += 1;

      if (taps >= puzzle.requiredTaps) {
        this.triggerCorrect();
      } else if (puzzle.showProgress !== false) {
        counterTxt.setText(`${taps} / ${puzzle.requiredTaps}`);
      }
    });

    this.stage.add([target, counterTxt]);

    if (Array.isArray(puzzle.decoys)) {
      puzzle.decoys.forEach((d) => {
        const btn = createButton(this.scene, {
          x: d.x,
          y: d.y,
          width: d.width || 110,
          height: d.height || 48,
          label: d.label,
          color: d.color || THEME.colors.accentBlue,
          shadowColor: THEME.colors.ink,
          onClick: () => this.triggerWrong(d.wrongMessage || 'That did not work!'),
        });
        this.stage.add(btn);
      });
    }
  }

  renderChoiceTrick(puzzle) {
    const centerX = this.scene.scale.width / 2;

    if (puzzle.prompt) {
      const promptObj = this.scene.add
        .text(centerX, puzzle.promptY ?? 265, puzzle.prompt, {
          fontFamily: THEME.fonts.display,
          fontSize: `${puzzle.promptSize || 22}px`,
          fontStyle: 'bold',
          color: THEME.colors.textPrimary,
          align: 'center',
          wordWrap: { width: 310 },
        })
        .setOrigin(0.5);
      this.stage.add(promptObj);
    }

    if (Array.isArray(puzzle.props)) {
      puzzle.props.forEach((p) => {
        this.stage.add(DoodleFactory.createProp(this.scene, p));
      });
    }

    (puzzle.options || []).forEach((opt, idx) => {
      const y = (puzzle.startY ?? 360) + idx * 74;
      const btn = createButton(this.scene, {
        x: opt.x ?? centerX,
        y: opt.y ?? y,
        width: opt.width ?? 254,
        height: opt.height ?? 56,
        radius: 18,
        label: opt.label,
        fontSize: 17,
        color: opt.color ?? THEME.colors.accentBlue,
        shadowColor: THEME.colors.ink,
        textColor: opt.textColor ?? THEME.colors.textPrimary,
        onClick: () => {
          if (opt.correct) {
            this.triggerCorrect();
          } else {
            this.triggerWrong(opt.wrongMessage || 'Think beyond the obvious!');
          }
        },
      });
      this.stage.add(btn);
    });

    if (puzzle.secretTarget) {
      const s = puzzle.secretTarget;
      const secretObj = DoodleFactory.createProp(this.scene, s);
      secretObj.setSize(s.hitW || 64, s.hitH || 64);
      secretObj.setInteractive({ useHandCursor: true });
      secretObj.on('pointerup', () => this.triggerCorrect());
      this.stage.add(secretObj);
    }

    if (Array.isArray(puzzle.covers)) {
      puzzle.covers.forEach((cov) => {
        const obj = DoodleFactory.createProp(this.scene, cov);
        this.makeDraggable(obj, cov.hitW || 90, cov.hitH || 90);
        this.stage.add(obj);
      });
    }
  }
}
