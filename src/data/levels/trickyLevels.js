import { THEME } from '../../config/theme.js';

const dist = (x1, y1, x2, y2) => Math.hypot(x1 - x2, y1 - y2);

/**
 * Levels 11–20: Tricky Questions (Easy -> Medium -> Hard)
 */
export const TRICKY_LEVELS = [
  {
    id: 11,
    category: 'tricky',
    difficulty: 'Easy',
    type: 'choice_trick',
    question: 'How many months in a year have 28 days?',
    hint: 'Does ONLY February have 28 days, or do all months reach day 28?',
    explanation: 'Every single month has at least 28 days — so all 12 months have 28 days!',
    startY: 320,
    options: [
      { label: '1 Month', correct: false, color: THEME.colors.accentBlue, wrongMessage: 'Think! April, May, June all have day 28 too!' },
      { label: '6 Months', correct: false, color: THEME.colors.accentPink, wrongMessage: 'More than 6!' },
      { label: '12 Months', correct: true, color: THEME.colors.accentPurple },
      { label: 'None', correct: false, color: THEME.colors.accentGold, wrongMessage: 'Impossible!' },
    ],
  },
  {
    id: 12,
    category: 'tricky',
    difficulty: 'Easy',
    type: 'choice_trick',
    question: 'A rooster sits on the peak of a barn roof and lays an egg. Which way does it roll?',
    hint: 'Read the very first two words again!',
    explanation: 'Roosters are male chickens — they do not lay eggs!',
    startY: 330,
    options: [
      { label: 'Rolls Left', correct: false, color: THEME.colors.accentBlue, wrongMessage: 'Wait... who laid the egg?' },
      { label: 'Rolls Right', correct: false, color: THEME.colors.accentPink, wrongMessage: 'Think about the bird!' },
      { label: 'Neither! No Egg!', correct: true, color: THEME.colors.accentPurple },
    ],
  },
  {
    id: 13,
    category: 'tricky',
    difficulty: 'Easy',
    type: 'drag_puzzle',
    question: 'Make the apple grow by giving it sunlight!',
    hint: 'The bright Sun is hidden behind the dark storm cloud.',
    explanation: 'Moving the storm cloud aside revealed the Sun to shine on the apple!',
    setup({ stage, createProp, makeDraggable, onCorrect, onWrong }) {
      let sunRevealed = false;
      const apple = createProp({ kind: 'apple', x: 195, y: 550, color: 0xef4444 });
      const sun = createProp({ kind: 'sun', x: 195, y: 310 });
      const cloud = createProp({ kind: 'cloud', x: 195, y: 310, scale: 1.45, variant: 'dark' });

      makeDraggable(cloud, 125, 80, {
        onDragEnd: () => {
          if (dist(cloud.x, cloud.y, sun.x, sun.y) > 75) {
            sunRevealed = true;
          }
        },
      });

      makeDraggable(sun, 86, 86, {
        onDragEnd: () => {
          if (!sunRevealed) {
            onWrong('Move the storm cloud out of the way first!');
            return;
          }
          if (dist(sun.x, sun.y, apple.x, apple.y) < 105) {
            apple.setScale(1.6);
            onCorrect();
          }
        },
      });

      stage.add([apple, sun, cloud]);
    },
  },
  {
    id: 14,
    category: 'tricky',
    difficulty: 'Easy',
    type: 'choice_trick',
    question: 'What gets wetter and wetter the more it dries?',
    hint: 'You use it right after taking a shower!',
    explanation: 'A Towel absorbs water as it dries you, so it gets wetter!',
    startY: 320,
    options: [
      { label: 'A Sponge', correct: false, color: THEME.colors.accentBlue, wrongMessage: 'Close, but sponges wash rather than dry!' },
      { label: 'A Towel', correct: true, color: THEME.colors.accentPurple },
      { label: 'Sunlight', correct: false, color: THEME.colors.accentGold, wrongMessage: 'Sun dries things without getting wet!' },
      { label: 'Ice Cube', correct: false, color: THEME.colors.accentCyan, wrongMessage: 'Ice melts, it does not dry!' },
    ],
  },
  {
    id: 15,
    category: 'tricky',
    difficulty: 'Medium',
    type: 'multi_tap',
    question: 'Hatch the giant mystery egg!',
    hint: 'Forget the buttons—tap directly on the egg 6 times to crack it open!',
    explanation: 'Tapping the egg itself 6 times cracked it right open!',
    requiredTaps: 6,
    promptHint: 'Find a way to crack it!',
    showProgress: true,
    target: { kind: 'egg', x: 195, y: 375, scale: 1.45, hitW: 110, hitH: 130 },
    decoys: [
      { x: 112, y: 545, width: 136, height: 50, label: 'HATCH!', color: THEME.colors.accentPink, wrongMessage: 'That button is fake! Tap the egg itself!' },
      { x: 278, y: 545, width: 136, height: 50, label: 'BREAK', color: THEME.colors.accentBlue, wrongMessage: 'Buttons do not crack eggs!' },
    ],
  },
  {
    id: 16,
    category: 'tricky',
    difficulty: 'Medium',
    type: 'choice_trick',
    question: 'Which is heavier: 1 kg of solid iron or 1 kg of fluffy feathers?',
    hint: 'Look at the numbers: 1 kg vs 1 kg!',
    explanation: 'Both weigh exactly 1 kilogram — they have the exact same weight!',
    startY: 340,
    options: [
      { label: '1 kg of Iron', correct: false, color: THEME.colors.accentBlue, wrongMessage: 'Iron is denser, not heavier when both are 1 kg!' },
      { label: '1 kg of Feathers', correct: false, color: THEME.colors.accentPink, wrongMessage: 'Feathers take more space, same weight!' },
      { label: 'Same Weight!', correct: true, color: THEME.colors.accentPurple },
    ],
  },
  {
    id: 17,
    category: 'tricky',
    difficulty: 'Medium',
    type: 'choice_trick',
    question: "Tom's mother has three children: April, May, and who is the third child?",
    hint: 'Look at the very first name in the question!',
    explanation: "It is Tom's mother — so Tom is the third child!",
    startY: 320,
    options: [
      { label: 'June', correct: false, color: THEME.colors.accentBlue, wrongMessage: 'Do not fall for the month pattern!' },
      { label: 'July', correct: false, color: THEME.colors.accentPink, wrongMessage: 'Read the start of the sentence again!' },
      { label: 'Tom', correct: true, color: THEME.colors.accentPurple },
      { label: 'March', correct: false, color: THEME.colors.accentGold, wrongMessage: 'Nope!' },
    ],
  },
  {
    id: 18,
    category: 'tricky',
    difficulty: 'Medium',
    type: 'hidden_find',
    question: 'Tap the GREEN circle!',
    hint: 'Do not see a green circle? Move the other shapes around to uncover it!',
    explanation: 'The green circle was hiding right behind the yellow circle!',
    targets: [{ id: 'green-circle', kind: 'circle', x: 270, y: 400, color: 0x22c55e, hitW: 66, hitH: 66 }],
    covers: [
      { kind: 'circle', x: 270, y: 400, scale: 1.25, color: THEME.colors.accentGold, hitW: 82, hitH: 82 },
    ],
    decoys: [
      { kind: 'circle', x: 115, y: 400, color: THEME.colors.accentBlue, wrongMessage: 'That circle is Blue!' },
      { kind: 'circle', x: 195, y: 530, color: THEME.colors.danger, wrongMessage: 'That circle is Red!' },
    ],
  },
  {
    id: 19,
    category: 'tricky',
    difficulty: 'Hard',
    type: 'keypad_trick',
    question: 'If 1 = 5, 2 = 25, 3 = 325, 4 = 4325, then 5 = ?',
    hint: 'Read the very first equality in the riddle again!',
    explanation: 'Since 1 = 5, by symmetry 5 = 1!',
    equation: '1 = 5  |  2 = 25\n3 = 325  |  4 = 4325\n5 = ?',
    equationX: 195,
    equationY: 318,
    equationSize: 28,
    answer: '1',
    wrongResponses: {
      54325: 'Too hasty! Look back at the VERY FIRST clue: 1 = 5!',
      5: 'Check the first equation!',
    },
  },
  {
    id: 20,
    category: 'tricky',
    difficulty: 'Hard',
    type: 'drag_puzzle',
    question: 'Pop the purple balloon!',
    hint: 'None of the buttons pop it—drag the balloon onto something sharp on the page!',
    explanation: 'The sharp barbed wire popped the balloon when you dragged the balloon onto it!',
    setup({ scene, stage, createProp, makeDraggable, onCorrect, onWrong }) {
      const balloon = createProp({ kind: 'balloon', x: 195, y: 325, color: THEME.colors.accentPurple });
      const wire = createProp({ kind: 'barbedWire', x: 195, y: 585, scale: 0.9 });

      const fakeBtn = createProp({ kind: 'card', x: 195, y: 465, color: THEME.colors.danger, label: 'POP!' });
      fakeBtn.setSize(94, 56);
      fakeBtn.setInteractive({ useHandCursor: true });
      fakeBtn.on('pointerup', () => onWrong('Fake button! Look for something actually sharp!'));

      makeDraggable(balloon, 64, 96, {
        onDragMove: () => {
          if (Math.abs(balloon.y - wire.y) < 42 && Math.abs(balloon.x - wire.x) < 120) {
            balloon.setVisible(false);
            const boom = scene.add.text(balloon.x, balloon.y, 'POP!', {
              fontFamily: THEME.fonts.display,
              fontSize: '28px',
              fontStyle: 'bold',
              color: '#dc2626',
            }).setOrigin(0.5);
            stage.add(boom);
            onCorrect();
          }
        },
      });

      stage.add([wire, fakeBtn, balloon]);
    },
  },
];
