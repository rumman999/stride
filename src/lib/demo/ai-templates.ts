// Simulated AI problem generator for the demo. It picks a ready-made problem by keyword
// (or a generic one) and returns it in the same JSON shape the real endpoint streams.
export type GeneratedProblem = {
  title: string;
  contentMd: string;
  testCases: { inputData: string; outputData: string }[];
};

const PRE = 'class="rounded-md p-4 bg-muted/50 font-mono text-sm overflow-x-auto my-4 border border-border shadow-sm"';
const pre = (s: string) => `<pre ${PRE}><code>${s.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</code></pre>`;

type Template = {
  match: RegExp;
  title: string;
  intro: string;
  input: string;
  output: string;
  example: [string, string];
  tests: string[];
  solve: (input: string) => string;
};

const templates: Template[] = [
  {
    match: /palindrom/i,
    title: 'Palindrome Check',
    intro: 'Given a string, decide whether it reads the same forwards and backwards.',
    input: 'The only line contains a string $s$ of lowercase letters, with $1 \\le |s| \\le 10^5$.',
    output: 'Print <code>YES</code> if $s$ is a palindrome and <code>NO</code> otherwise.',
    example: ['racecar', 'YES'],
    tests: ['racecar', 'hello', 'a', 'noon', 'abca'],
    solve: (s) => (s === [...s].reverse().join('') ? 'YES' : 'NO'),
  },
  {
    match: /fib/i,
    title: 'Fibonacci Modulo',
    intro: 'The Fibonacci numbers are defined by $F_1 = F_2 = 1$ and $F_n = F_{n-1} + F_{n-2}$.',
    input: 'The only input line has an integer $n\\ (1 \\le n \\le 10^6)$.',
    output: 'Print $F_n \\bmod (10^9+7)$.',
    example: ['10', '55'],
    tests: ['1', '2', '10', '50', '1000000'],
    solve: (s) => {
      const n = Number(s);
      const M = 1000000007n;
      let a = 1n;
      let b = 1n;
      for (let i = 3; i <= n; i++) [a, b] = [b, (a + b) % M];
      return String(n <= 2 ? 1 : b);
    },
  },
  {
    match: /prime/i,
    title: 'Count Primes',
    intro: 'Count how many prime numbers are less than or equal to a given bound.',
    input: 'The only input line has an integer $N\\ (1 \\le N \\le 10^6)$.',
    output: 'Print the number of primes $p$ with $p \\le N$.',
    example: ['10', '4'],
    tests: ['1', '10', '30', '100', '1000'],
    solve: (s) => {
      const n = Number(s);
      let count = 0;
      for (let i = 2; i <= n; i++) {
        let prime = true;
        for (let d = 2; d * d <= i; d++) if (i % d === 0) { prime = false; break; }
        if (prime) count++;
      }
      return String(count);
    },
  },
  {
    match: /sort|array|subarray|max/i,
    title: 'Maximum Subarray Sum',
    intro: 'Given an array of integers, find the largest sum of a non-empty contiguous subarray.',
    input: 'The first line contains $n\\ (1 \\le n \\le 2 \\cdot 10^5)$. The second line contains $n$ integers $a_i$ with $|a_i| \\le 10^9$.',
    output: 'Print the maximum subarray sum.',
    example: ['5\n-2 1 -3 4 -1', '4'],
    tests: ['5\n-2 1 -3 4 -1', '3\n-1 -2 -3', '4\n5 4 -1 7', '1\n0'],
    solve: (s) => {
      const [, line = ''] = s.split('\n');
      const a = line.trim().split(/\s+/).map(Number);
      let best = a[0];
      let cur = a[0];
      for (let i = 1; i < a.length; i++) {
        cur = Math.max(a[i], cur + a[i]);
        best = Math.max(best, cur);
      }
      return String(best);
    },
  },
];

function generic(idea: string): Template {
  return {
    match: /.*/,
    title: 'Sum of Digits',
    intro: `This problem was generated from the idea: <em>${idea.replace(/</g, '&lt;')}</em>. Compute the sum of the decimal digits of a number.`,
    input: 'The only line contains an integer $n\\ (0 \\le n \\le 10^{18})$.',
    output: 'Print the sum of the digits of $n$.',
    example: ['1234', '10'],
    tests: ['0', '7', '1234', '999999', '1000000000000000000'],
    solve: (s) => String([...s].reduce((acc, ch) => acc + Number(ch), 0)),
  };
}

export function generateProblem(prompt: string, currentTitle?: string): GeneratedProblem {
  const t = templates.find((x) => x.match.test(prompt)) ?? generic(prompt.slice(0, 200));
  const contentMd =
    `<p>${t.intro}</p>` +
    `<h2>Input</h2><p>${t.input}</p>` +
    `<h2>Output</h2><p>${t.output}</p>` +
    `<h2>Example</h2><p>Input:</p>${pre(t.example[0])}<p>Output:</p>${pre(t.example[1])}`;
  return {
    title: currentTitle?.trim() || t.title,
    contentMd,
    testCases: t.tests.map((inputData) => ({ inputData, outputData: t.solve(inputData) })),
  };
}
