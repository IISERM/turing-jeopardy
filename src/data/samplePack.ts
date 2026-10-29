import { QuestionPack } from '../types/game';

export const SAMPLE_PACK: QuestionPack = {
  id: 'turing-iiser-mohali-01',
  title: 'Turing Club LH Quiz Night #1',
  author: 'Turing Club Core Team (IISER Mohali)',
  createdAt: '2026-10-29',
  round1: [
    {
      id: 'cat-1',
      title: 'ALGORITHMS & LORE',
      commentary: 'Classic CS fundamentals and complexity.',
      clues: [
        {
          id: 'c1-100',
          points: 100,
          clueText: 'Named after a Persian mathematician, this step-by-step procedure solves a computational problem.',
          answerText: 'What is an Algorithm? (Al-Khwarizmi)',
        },
        {
          id: 'c1-200',
          points: 200,
          clueText: 'This sorting algorithm repeatedly steps through the list, compares adjacent elements, and swaps them if they are in the wrong order.',
          answerText: 'What is Bubble Sort?',
        },
        {
          id: 'c1-300',
          points: 300,
          clueText: 'Edsger Dijkstra conceived this shortest-path algorithm in 20 minutes while drinking coffee at a cafe in this Dutch city.',
          answerText: 'What is Amsterdam?',
        },
        {
          id: 'c1-400',
          points: 400,
          clueText: 'A problem is in this complexity class if a proposed solution can be verified in polynomial time by a deterministic Turing machine.',
          answerText: 'What is NP (Nondeterministic Polynomial time)?',
          isDailyDouble: true,
        },
        {
          id: 'c1-500',
          points: 500,
          clueText: 'This dynamic programming algorithm finds the shortest paths between all pairs of vertices in a weighted graph in O(V³) time.',
          answerText: 'What is the Floyd–Warshall Algorithm?',
        },
      ],
    },
    {
      id: 'cat-2',
      title: 'WHAT DOES IT PRINT?',
      commentary: 'Look closely at the code snippet on screen.',
      clues: [
        {
          id: 'c2-100',
          points: 100,
          clueText: 'Predict the output of this Python one-liner:',
          codeSnippet: 'print("Turing"[::-1])',
          answerText: 'gniruT',
        },
        {
          id: 'c2-200',
          points: 200,
          clueText: 'In JavaScript, evaluating this expression yields a notoriously quirky result:',
          codeSnippet: 'console.log(typeof NaN);',
          answerText: '"number"',
        },
        {
          id: 'c2-300',
          points: 300,
          clueText: 'What is printed by this Python list comprehension?',
          codeSnippet: 'x = [i**2 for i in range(5) if i % 2 == 1]\nprint(sum(x))',
          answerText: '10 (1² + 3² = 1 + 9)',
        },
        {
          id: 'c2-400',
          points: 400,
          clueText: 'In C, what does this bitwise check evaluate to for n = 16?',
          codeSnippet: 'int n = 16;\nprintf("%d", (n > 0) && ((n & (n - 1)) == 0));',
          answerText: '1 (True — checks if n is a power of 2)',
        },
        {
          id: 'c2-500',
          points: 500,
          clueText: 'Due to Python default mutable arguments, what is printed on the SECOND call?',
          codeSnippet: 'def append_to(val, arr=[]):\n    arr.append(val)\n    return arr\n\nappend_to(1)\nprint(append_to(2))',
          answerText: '[1, 2]',
        },
      ],
    },
    {
      id: 'cat-3',
      title: 'SCIENTIFIC COMPUTING',
      commentary: 'Where Physics, Bio, Math & Chem meet code.',
      clues: [
        {
          id: 'c3-100',
          points: 100,
          clueText: 'This foundational Python library provides the ndarray object for fast vectorized array operations.',
          answerText: 'What is NumPy?',
        },
        {
          id: 'c3-200',
          points: 200,
          clueText: 'Named after a famous casino in Monaco, this class of algorithms relies on repeated random sampling to obtain numerical results.',
          answerText: 'What is the Monte Carlo method?',
        },
        {
          id: 'c3-300',
          points: 300,
          clueText: 'Developed by DeepMind, this AI system revolutionized structural biology by predicting 3D protein structures from amino acid sequences.',
          answerText: 'What is AlphaFold?',
        },
        {
          id: 'c3-400',
          points: 400,
          clueText: 'This family of iterative methods (often RK4) is the workhorse for numerically integrating ordinary differential equations.',
          answerText: 'What is the Runge–Kutta method?',
        },
        {
          id: 'c3-500',
          points: 500,
          clueText: 'Cooley and Tukey popularized this algorithm in 1965, reducing Discrete Fourier Transform complexity from O(N²) to O(N log N).',
          answerText: 'What is the Fast Fourier Transform (FFT)?',
        },
      ],
    },
    {
      id: 'cat-4',
      title: 'LINUX & TERMINAL',
      commentary: 'RTFM and watch your permissions.',
      clues: [
        {
          id: 'c4-100',
          points: 100,
          clueText: 'Typing this 3-letter command prints the full path of your current working directory.',
          answerText: 'What is pwd?',
        },
        {
          id: 'c4-200',
          points: 200,
          clueText: 'Setting file permissions to this famous 3-digit octal number grants read, write, and execute permissions to everyone.',
          answerText: 'What is 777 (chmod 777)?',
        },
        {
          id: 'c4-300',
          points: 300,
          clueText: 'Named after the creator of Linux, this distributed version control system was built in 2005 to manage the Linux kernel.',
          answerText: 'What is Git (by Linus Torvalds)?',
        },
        {
          id: 'c4-400',
          points: 400,
          clueText: 'In bash, redirecting standard error to standard output and discarding both is written by sending output to this special device file.',
          answerText: 'What is /dev/null?',
        },
        {
          id: 'c4-500',
          points: 500,
          clueText: 'What infamous 13-character bash fork bomb defines a function named ":" that calls itself twice in a pipeline?',
          codeSnippet: ':(){ :|:& };:',
          answerText: 'What is the Bash Fork Bomb?',
        },
      ],
    },
    {
      id: 'cat-5',
      title: 'TURING & AI HISTORY',
      commentary: 'From Bletchley Park to Transformers.',
      clues: [
        {
          id: 'c5-100',
          points: 100,
          clueText: 'Alan Turing originally called his famous 1950 criterion for machine intelligence by this three-word parlor game name.',
          answerText: 'What is The Imitation Game?',
        },
        {
          id: 'c5-200',
          points: 200,
          clueText: 'In 1997, this IBM supercomputer defeated reigning World Chess Champion Garry Kasparov in a six-game match.',
          answerText: 'What is Deep Blue?',
        },
        {
          id: 'c5-300',
          points: 300,
          clueText: 'This 2017 Google Brain paper introduced the Transformer architecture with a title declaring that this mechanism "Is All You Need".',
          answerText: 'What is Attention ("Attention Is All You Need")?',
          isDailyDouble: true,
        },
        {
          id: 'c5-400',
          points: 400,
          clueText: 'Turing proved in 1936 that no general algorithm can exist to solve this problem of determining whether an arbitrary program finishes running.',
          answerText: 'What is the Halting Problem?',
        },
        {
          id: 'c5-500',
          points: 500,
          clueText: 'Often credited as the world’s first computer programmer, she wrote an algorithm for Charles Babbage’s Analytical Engine to compute Bernoulli numbers.',
          answerText: 'Who is Ada Lovelace?',
        },
      ],
    },
  ],
  finalJeopardy: {
    categoryTitle: 'COMPUTATIONAL COMPLEXITY & CRYPTOGRAPHY',
    clueText:
      'Published in 1977 by three MIT researchers, the security of this foundational public-key cryptosystem relies on the practical difficulty of factoring the product of two large prime numbers.',
    answerText: 'What is RSA (Rivest–Shamir–Adleman)?',
  },
};
