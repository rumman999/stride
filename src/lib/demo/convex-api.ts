// Stand-in for `$convex/_generated/api`: `api.sections.list` becomes the reference "sections:list".
export type DemoRef = { readonly __name: string };

function makeRef(path: string[]): any {
  return new Proxy({} as Record<string, unknown>, {
    get(_target, prop) {
      if (prop === '__name') return path.join(':');
      if (typeof prop !== 'string') return undefined;
      return makeRef([...path, prop]);
    },
  });
}

export const api: any = makeRef([]);
export const internal: any = makeRef([]);
