// First-run data for the frontend-only demo. Inserted once per browser, then persisted.
// Names and emails are invented. Demo logins: the accounts on the login page, password "pass".
import { makeCtx, persist, storeFile } from './engine';

const DAY = 24 * 60 * 60 * 1000;
const PASS = 'pass';

type Ids = Record<string, string>;

const reference = {
  sum: (s: string) => { const [a, b] = s.split(/\s+/).map(Number); return String(a + b); },
  max3: (s: string) => String(Math.max(...s.split(/\s+/).map(Number))),
  palindrome: (s: string) => (s === [...s].reverse().join('') ? 'YES' : 'NO'),
  fib: (s: string) => {
    const n = Number(s); const M = 1000000007n; let a = 1n; let b = 1n;
    for (let i = 3; i <= n; i++) [a, b] = [b, (a + b) % M];
    return String(n <= 2 ? 1 : b);
  },
  primes: (s: string) => {
    const n = Number(s); let c = 0;
    for (let i = 2; i <= n; i++) { let p = true; for (let d = 2; d * d <= i; d++) if (i % d === 0) { p = false; break; } if (p) c++; }
    return String(c);
  },
  reverseList: (s: string) => s.split(/\s+/).reverse().join(' '),
  bsearch: (s: string) => {
    const [head, arr = ''] = s.split('\n'); const [, x] = head.trim().split(/\s+/).map(Number);
    const a = arr.trim().split(/\s+/).map(Number); return String(a.indexOf(x));
  },
  coins: (s: string) => {
    let amt = Number(s); let c = 0;
    for (const d of [25, 10, 5, 1]) { c += Math.floor(amt / d); amt %= d; }
    return String(c);
  },
};

const PRE = 'class="rounded-md p-4 bg-muted/50 font-mono text-sm overflow-x-auto my-4 border border-border shadow-sm"';
const pre = (s: string) => `<pre ${PRE}><code>${s}</code></pre>`;
const problemHtml = (intro: string, input: string, output: string, exIn: string, exOut: string) =>
  `<p>${intro}</p><h2>Input</h2><p>${input}</p><h2>Output</h2><p>${output}</p><h2>Example</h2><p>Input:</p>${pre(exIn)}<p>Output:</p>${pre(exOut)}`;

const PROBLEMS = [
  {
    key: 'sum', title: 'Sum of Two Numbers', by: 't1',
    html: problemHtml('Read two integers and print their sum.', 'One line with integers $a$ and $b$ ($|a|, |b| \\le 10^9$).', 'Print $a + b$.', '2 3', '5'),
    inputs: ['2 3', '-4 10', '0 0', '1000000 2345678'], fn: reference.sum,
  },
  {
    key: 'max3', title: 'Largest of Three', by: 't1',
    html: problemHtml('Read three integers and print the largest one.', 'One line with three integers.', 'Print the largest integer.', '1 9 4', '9'),
    inputs: ['1 9 4', '7 7 2', '-1 -5 -3', '10 10 10'], fn: reference.max3,
  },
  {
    key: 'pal', title: 'Palindrome Check', by: 't1',
    html: problemHtml('Decide whether a string reads the same forwards and backwards.', 'One line with a string $s$ of lowercase letters, $1 \\le |s| \\le 10^5$.', 'Print <code>YES</code> or <code>NO</code>.', 'racecar', 'YES'),
    inputs: ['racecar', 'hello', 'a', 'noon'], fn: reference.palindrome,
  },
  {
    key: 'fib', title: 'Fibonacci Modulo', by: 't2',
    html: problemHtml('$F_1 = F_2 = 1$ and $F_n = F_{n-1} + F_{n-2}$.', 'One integer $n\\ (1 \\le n \\le 10^6)$.', 'Print $F_n \\bmod (10^9+7)$.', '10', '55'),
    inputs: ['1', '10', '50', '1000000'], fn: reference.fib,
  },
  {
    key: 'primes', title: 'Count Primes', by: 't2',
    html: problemHtml('Count the primes less than or equal to $N$.', 'One integer $N\\ (1 \\le N \\le 10^6)$.', 'Print the number of primes $p \\le N$.', '10', '4'),
    inputs: ['10', '30', '100', '1000'], fn: reference.primes,
  },
  {
    key: 'rev', title: 'Reverse a Linked List', by: 't2',
    html: problemHtml('A singly linked list is given as its values in order. Output them reversed.', 'One line with the $n$ values ($1 \\le n \\le 10^5$).', 'Print the values in reverse order, space-separated.', '1 2 3 4', '4 3 2 1'),
    inputs: ['1 2 3 4', '7', '5 5 9'], fn: reference.reverseList,
  },
  {
    key: 'bs', title: 'Binary Search', by: 't2',
    html: problemHtml('Find the index of $x$ in a sorted array (0-based), or $-1$ if absent.', 'First line: $n$ and $x$. Second line: $n$ sorted integers.', 'Print the index of $x$, or $-1$.', '5 3\n1 2 3 4 5', '2'),
    inputs: ['5 3\n1 2 3 4 5', '4 9\n1 2 3 4', '3 1\n1 1 1'], fn: reference.bsearch,
  },
  {
    key: 'coins', title: 'Minimum Coins', by: 't3',
    html: problemHtml('Using coins of value 25, 10, 5 and 1, make an amount with the fewest coins.', 'One integer $A\\ (0 \\le A \\le 10^6)$.', 'Print the minimum number of coins.', '41', '5'),
    inputs: ['41', '99', '7', '0'], fn: reference.coins,
  },
];

const PY_SOLUTION: Record<string, string> = {
  sum: 'a, b = map(int, input().split())\nprint(a + b)',
  max3: 'print(max(map(int, input().split())))',
  pal: 's = input().strip()\nprint("YES" if s == s[::-1] else "NO")',
};

const txt = (s: string) => `data:text/plain;base64,${btoa(s)}`;

export async function seedDemo(): Promise<void> {
  const { db } = makeCtx();
  const now = Date.now();
  const ids: Ids = {};
  const ins = async (table: string, key: string, doc: Record<string, unknown>) => (ids[key] = await db.insert(table, doc));

  // Users
  const userSpecs: Array<[string, string, string, string]> = [
    ['admin', 'Demo Admin', 'admin@uiu.bd', 'admin'],
    ['t1', 'Dr. Ayesha Karim', 'sidratul@uiu.bd', 'teacher'],
    ['t2', 'Tanvin Hasan', 'tanvin@uiu.bd', 'teacher'],
    ['t3', 'Mahbub Alam', 'mahbub@demo.local', 'teacher'],
    ['s1', 'Rafi Ahmed', 'ffaisal23@uiu.bd', 'student'],
    ['s2', 'Nila Chowdhury', 'rhasan21@uiu.bd', 'student'],
    ['s3', 'Imran Siddiqui', 'student3@demo.local', 'student'],
    ['s4', 'Sara Mahmud', 'student4@demo.local', 'student'],
    ['s5', 'Tahsin Karim', 'student5@demo.local', 'student'],
    ['s6', 'Ruma Akter', 'student6@demo.local', 'student'],
    ['s7', 'Arif Hossain', 'student7@demo.local', 'student'],
    ['s8', 'Mim Sultana', 'student8@demo.local', 'student'],
    ['s9', 'Nabil Rahman', 'student9@demo.local', 'student'],
    ['s10', 'Faria Islam', 'student10@demo.local', 'student'],
    ['s11', 'Shafin Ahmed', 'student11@demo.local', 'student'],
    ['s12', 'Lamia Haque', 'student12@demo.local', 'student'],
  ];
  for (const [key, name, email, role] of userSpecs) {
    await ins('users', key, { name, email, passwordHash: PASS, role, aboutMd: '', avatarUrl: undefined, createdAt: now - 60 * DAY, updatedAt: now });
  }

  // Sections and memberships
  await ins('sections', 'sec101', { name: 'CSE 101 - Introduction to Programming', aboutMd: 'C fundamentals, control flow and functions.', createdAt: now - 60 * DAY, updatedAt: now });
  await ins('sections', 'sec215', { name: 'CSE 215 - Data Structures', aboutMd: 'Arrays, linked lists, stacks, queues, trees.', createdAt: now - 50 * DAY, updatedAt: now });
  await ins('sections', 'sec327', { name: 'CSE 327 - Algorithms', aboutMd: 'Greedy methods, dynamic programming and graphs.', createdAt: now - 40 * DAY, updatedAt: now });

  const teach: Array<[string, string]> = [['sec101', 't1'], ['sec215', 't2'], ['sec327', 't3'], ['sec327', 't1']];
  for (const [s, t] of teach) await db.insert('sectionTeachers', { sectionId: ids[s], teacherId: ids[t], createdAt: now });
  const enrol: Array<[string, string[]]> = [
    ['sec101', ['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8']],
    ['sec215', ['s1', 's2', 's9', 's10', 's11']],
    ['sec327', ['s12', 's7', 's3', 's8', 's11', 's4']],
  ];
  for (const [s, list] of enrol) for (const st of list) await db.insert('sectionStudents', { sectionId: ids[s], studentId: ids[st], createdAt: now });

  // Problems and their test cases (expected outputs come from reference solutions)
  for (const p of PROBLEMS) {
    await ins('problems', p.key, { createdBy: ids[p.by], title: p.title, contentMd: p.html, createdAt: now - 30 * DAY, updatedAt: now });
    let order = 0;
    for (const input of p.inputs) {
      await db.insert('problemIos', { problemId: ids[p.key], inputData: input, outputData: p.fn(input), ioOrder: order++ });
    }
  }

  // Activities (classes and exams), some past, some upcoming
  const act = async (key: string, sec: string, title: string, type: 'class' | 'exam', startDays: number, hours: number) =>
    ins('activities', key, { sectionId: ids[sec], title, type, startTime: now + startDays * DAY, endTime: now + startDays * DAY + hours * 3600_000, createdAt: now - 20 * DAY, updatedAt: now });
  await act('a1', 'sec101', 'Lab 1: Variables and I/O', 'class', -14, 1);
  await act('a2', 'sec101', 'Quiz 1: Conditionals', 'exam', -7, 1);
  await act('a3', 'sec101', 'Lab 4: Loops', 'class', 2, 2);
  await act('a4', 'sec101', 'Midterm Exam', 'exam', 5, 2);
  await act('a5', 'sec215', 'Lab 1: Arrays', 'class', -10, 2);
  await act('a6', 'sec215', 'Lab 3: Linked Lists', 'class', 1, 2);
  await act('a7', 'sec215', 'Midterm Exam', 'exam', 9, 2);
  await act('a8', 'sec327', 'Assignment 1: Greedy', 'class', -3, 24);
  await act('a9', 'sec327', 'Final Exam', 'exam', 20, 3);

  const attach = async (a: string, p: string, order: number) =>
    db.insert('activityProblems', { activityId: ids[a], problemId: ids[p], problemOrder: order, createdAt: now });
  await attach('a1', 'sum', 0);
  await attach('a1', 'max3', 1);
  await attach('a2', 'pal', 0);
  await attach('a5', 'rev', 0);
  await attach('a5', 'bs', 1);
  await attach('a6', 'rev', 0);
  await attach('a8', 'coins', 0);
  await attach('a8', 'primes', 1);

  // Past submissions (a few correct, some wrong)
  const sub = async (author: string, a: string, p: string, code: string, verdict: string, daysAgo: number) =>
    db.insert('submissions', { authorId: ids[author], problemId: ids[p], activityId: ids[a], content: code, languageId: 71, judgeVerdict: verdict, submittedAt: now - daysAgo * DAY });
  await sub('s1', 'a1', 'sum', PY_SOLUTION.sum, 'Accepted', 13);
  await sub('s2', 'a1', 'sum', 'print(0)', 'Wrong Answer', 13);
  await sub('s2', 'a1', 'sum', PY_SOLUTION.sum, 'Accepted', 13);
  await sub('s1', 'a1', 'max3', PY_SOLUTION.max3, 'Accepted', 13);
  await sub('s3', 'a1', 'max3', 'print(max(input()))', 'Wrong Answer', 12);
  await sub('s1', 'a2', 'pal', PY_SOLUTION.pal, 'Accepted', 6);
  await sub('s4', 'a2', 'pal', 'print("YES")', 'Wrong Answer', 6);

  // Forum: tags, posts, comments
  const tagKeys = ['help', 'c', 'data-structures', 'announcements', 'exam'];
  for (const t of tagKeys) await ins('tags', `tag_${t}`, { name: t });
  const post = async (key: string, author: string, title: string, body: string, daysAgo: number, tags: string[], score: number) => {
    await ins('posts', key, { authorId: ids[author], title, contentMd: body, score, createdAt: now - daysAgo * DAY, updatedAt: now - daysAgo * DAY });
    for (const t of tags) await db.insert('postTags', { postId: ids[key], tagId: ids[`tag_${t}`] });
  };
  await post('p1', 's1', 'Why does my scanf loop forever?', 'I call <code>scanf</code> inside a <code>while</code> loop and it never ends when the input is invalid. Any ideas?', 1, ['help', 'c'], 12);
  await post('p2', 't2', 'Reminder: Lab 3 reading', "Please read the linked-list chapter before Monday's lab.", 3, ['announcements', 'data-structures'], 5);
  await post('p3', 's2', 'Study group for the midterm?', 'Anyone want to practise binary search and arrays together this week?', 2, ['exam'], 4);
  await post('p4', 's12', 'Greedy vs DP for coin change', 'When does greedy work for making change? The coins 1, 3, 4 break it.', 4, ['help'], 9);
  const comment = async (author: string, postKey: string, content: string, daysAgo: number, parent?: string) =>
    db.insert('comments', { authorId: ids[author], postId: ids[postKey], parentCommentId: parent ? ids[parent] : undefined, content, score: 0, createdAt: now - daysAgo * DAY, updatedAt: now - daysAgo * DAY });
  await comment('t1', 'p1', 'Check the return value of <code>scanf</code>: it returns <code>EOF</code> or the count read. Break out when it is not 1.', 1);
  await comment('s2', 'p1', 'This fixed mine, thanks!', 1);
  await comment('s3', 'p2', 'Will the reading be posted on the course page?', 2);
  await comment('t2', 'p2', 'Yes, I will upload it under the section resources.', 2);
  await comment('s4', 'p4', 'Greedy fails for coins 1, 3, 4 when making 6: greedy gives 4+1+1, optimal is 3+3.', 3);

  // Chats: a class chat, a study group, and a direct message
  const chat = async (key: string, name: string, members: string[], messages: Array<[string, string, number]>) => {
    await ins('chats', key, { name, createdAt: now - 20 * DAY });
    for (const m of members) await db.insert('chatMembers', { chatId: ids[key], userId: ids[m], joinedAt: now - 20 * DAY, lastReadAt: now });
    for (const [who, text, minsAgo] of messages) {
      await db.insert('messages', { chatId: ids[key], senderId: ids[who], content: text, sentAt: now - minsAgo * 60_000 });
    }
  };
  await chat('c1', 'CSE 101 Class Chat', ['t1', 's1', 's2', 's3', 's4', 's5', 's6', 's7', 's8'], [
    ['t1', 'Welcome everyone! Lab 1 solutions are in the activity page.', 600],
    ['s1', 'Is the midterm open book?', 240],
    ['t1', 'Closed book, but you can bring one handwritten A4 sheet.', 200],
    ['s2', 'Thanks ma\'am!', 190],
  ]);
  await chat('c2', 'Study Group - Data Structures', ['s2', 's9', 's10', 't2'], [
    ['s9', 'Who finished the linked list lab?', 90],
    ['s10', 'I did, the reverse function was the tricky part.', 80],
    ['t2', 'Good progress. Post your approach in the forum if you get stuck.', 60],
  ]);
  await chat('c3', 'Direct message', ['s1', 's4'], [['s4', 'Did you get the palindrome test case with the trailing space?', 30]]);

  // Section resources (stored as small text files)
  const lectureFile = storeFile(txt('Week 1 lecture notes\n\n- Variables and types\n- Input and output\n- Operators\n'));
  const labFile = storeFile(txt('Lab 1 handout\n\nWrite a program that reads two integers and prints their sum.\n'));
  await db.insert('sectionResources', { sectionId: ids.sec101, storageId: lectureFile, title: 'Week 1 lecture notes.txt', group: 'Lectures', uploadedBy: ids.t1, createdAt: now - 14 * DAY });
  await db.insert('sectionResources', { sectionId: ids.sec101, storageId: labFile, title: 'Lab 1 handout.txt', group: 'Labs', uploadedBy: ids.t1, createdAt: now - 14 * DAY });

  persist();
}
