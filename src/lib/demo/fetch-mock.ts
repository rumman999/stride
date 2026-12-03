// Simulated server routes for the demo: Judge0 code execution, AI problem generation,
// and file uploads. Installed once in the browser; any other request goes to the network.
import { generateProblem } from './ai-templates';
import { makeCtx, persist, storeFile } from './engine';

const LANGUAGES = [
  { id: 71, name: 'Python (3.12.5)' },
  { id: 63, name: 'JavaScript (Node.js 22.08.0)' },
  { id: 74, name: 'TypeScript (5.6.2)' },
  { id: 54, name: 'C++ (GCC 14.1.0)' },
  { id: 50, name: 'C (GCC 14.1.0)' },
  { id: 62, name: 'Java (OpenJDK 17.0.6)' },
  { id: 60, name: 'Go (1.23.0)' },
  { id: 73, name: 'Rust (1.85.0)' },
];

const STATUS = {
  accepted: { id: 3, description: 'Accepted' },
  wrong: { id: 4, description: 'Wrong Answer' },
  compile: { id: 6, description: 'Compilation Error' },
};

// Source code that prints nothing never produces output, so it is judged Wrong Answer.
const PRINTS = /print|console\.log|cout|System\.out|printf|writeln|echo|fmt\.Print|println/;

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

function balanced(src: string): boolean {
  const pairs: Record<string, string> = { ')': '(', ']': '[', '}': '{' };
  const stack: string[] = [];
  for (const ch of src) {
    if ('([{'.includes(ch)) stack.push(ch);
    else if (pairs[ch] && stack.pop() !== pairs[ch]) return false;
  }
  return stack.length === 0;
}

// Known expected output for a test input, taken from the problem test cases in the demo data.
function expectedFor(stdin: string | null | undefined): string | null {
  if (stdin == null) return null;
  const want = stdin.trim();
  const hit = makeCtx().db.query('problemIos').collect().find((io: any) => io.inputData.trim() === want);
  return hit ? hit.outputData : null;
}

function judge(source: string, languageId: number, stdin: string | null | undefined) {
  const base = {
    token: crypto.randomUUID(),
    stdout: null as string | null,
    stderr: null as string | null,
    compile_output: null as string | null,
    message: null as string | null,
    exit_code: 0 as number | null,
    exit_signal: null as number | null,
    status: STATUS.accepted,
    created_at: new Date().toISOString(),
    finished_at: new Date().toISOString(),
    time: '0.012',
    wall_time: '0.019',
    memory: 9216 as number | null,
  };
  if (!source.trim()) {
    return { ...base, status: STATUS.compile, compile_output: '(simulated) empty source file', exit_code: 1 };
  }
  if (languageId !== 71 && !balanced(source)) {
    return { ...base, status: STATUS.compile, compile_output: '(simulated) syntax error: unbalanced brackets', exit_code: 1 };
  }
  if (!PRINTS.test(source)) {
    return { ...base, status: STATUS.wrong, stdout: '', exit_code: 0 };
  }
  const expected = expectedFor(stdin);
  return {
    ...base,
    stdout: expected ?? `(simulated) demo build does not run code; expected output unknown for this input`,
  };
}

async function readJson(init?: RequestInit): Promise<any> {
  return typeof init?.body === 'string' ? JSON.parse(init.body) : {};
}

function streamText(text: string): Response {
  const encoder = new TextEncoder();
  const chunks: string[] = [];
  for (let i = 0; i < text.length; i += 48) chunks.push(text.slice(i, i + 48));
  const stream = new ReadableStream({
    async start(controller) {
      for (const chunk of chunks) {
        controller.enqueue(encoder.encode(chunk));
        await new Promise((r) => setTimeout(r, 35));
      }
      controller.close();
    },
  });
  return new Response(stream, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}

const readAsDataUrl = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });

export function installFetchMock(): void {
  if (typeof window === 'undefined' || (window as any).__strideDemoFetch) return;
  (window as any).__strideDemoFetch = true;
  const realFetch = window.fetch.bind(window);

  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const raw = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    const path = raw.replace(/^https?:\/\/[^/]+/, '');
    const method = (init?.method ?? (typeof input === 'object' && 'method' in input ? input.method : 'GET')).toUpperCase();

    if (path.startsWith('/__demo-upload/') && method === 'POST') {
      const dataUrl = await readAsDataUrl(init?.body as Blob);
      const storageId = storeFile(dataUrl);
      persist();
      return jsonResponse({ storageId });
    }

    if (path.startsWith('/api/judge0/languages') && method === 'GET') {
      return jsonResponse(LANGUAGES);
    }

    if (path.startsWith('/api/judge0/submissions/batch') && method === 'POST') {
      const body = await readJson(init);
      const submissions = (body.submissions ?? []).map((s: any) => judge(s.source_code ?? '', s.language_id, s.stdin));
      return jsonResponse({ submissions });
    }

    if (path.startsWith('/api/judge0/submissions') && method === 'POST') {
      const body = await readJson(init);
      return jsonResponse(judge(body.source_code ?? '', body.language_id, body.stdin));
    }

    if (path.startsWith('/api/ai/generate-problem') && method === 'POST') {
      const body = await readJson(init);
      if (!body.prompt) return jsonResponse({ error: 'Prompt is required' }, 400);
      return streamText(JSON.stringify(generateProblem(String(body.prompt), body.currentTitle)));
    }

    return realFetch(input, init);
  };
}
