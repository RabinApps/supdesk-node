import ts from 'typescript';
import { expect, it } from 'vitest';
import cases from './client-cases.json';

/**
 * Checks the hand-written types against `client-cases.json`, which has every parameter and reply
 * field of the API. The types are gone at run time, so this writes the calls out as TypeScript and
 * compiles them: a field or value that a type lacks is then a compile error.
 */

const root = ts.sys.getCurrentDirectory();
const fileName = `${root}/test/client-types.generated.ts`;

function compile(source: string): string[] {
  const { config } = ts.readConfigFile(`${root}/tsconfig.json`, ts.sys.readFile);
  const { options } = ts.parseJsonConfigFileContent(config, ts.sys, root);
  const host = ts.createCompilerHost(options);
  const { fileExists, getSourceFile } = host;
  host.fileExists = (name) => name === fileName || fileExists(name);
  host.getSourceFile = (name, target, ...rest) =>
    name === fileName ? ts.createSourceFile(name, source, target) : getSourceFile(name, target, ...rest);
  const program = ts.createProgram([fileName], { ...options, noEmit: true, noUnusedLocals: false }, host);
  const lines = source.split('\n');
  return ts.getPreEmitDiagnostics(program).map(({ start = 0, messageText }) => {
    const line = lines[source.slice(0, start).split('\n').length - 1];
    return `${ts.flattenDiagnosticMessageText(messageText, '\n')}\n  in ${line}`;
  });
}

const header = [
  "import type * as supdesk from '../src/index.js';",
  'declare const client: supdesk.SupDesk;',
  'type Reply<T> = T extends supdesk.Page<infer Item> ? { data: Item[]; pagination: supdesk.PaginationMeta } : T;',
];

it('has a type for every parameter and reply field', () => {
  const calls = cases.calls.filter((one) => !('error' in one));
  const source = calls.flatMap(({ operation, ids, params, responses }, i) => {
    // Unlinking is an update that sends null.
    const isUnlink = operation === 'customers.unlink';
    const method = isUnlink ? 'customers.update' : operation.replace(/_(\w)/g, (_, c: string) => c.toUpperCase());
    const sent = isUnlink ? { primary_customer_id: null } : params;
    const args = [...ids, ...(Object.keys(sent).length > 0 ? [sent] : [])];
    const lines = [`const r${i} = await client.${method}(${args.map((arg) => JSON.stringify(arg)).join(', ')});`];
    const body = (responses.at(-1) as { body?: Record<string, unknown> }).body;
    if (body) {
      const reply = Object.keys(body).length > 1 ? body : body.data;
      lines.push(`const e${i}: Reply<typeof r${i}> = ${JSON.stringify(reply)};`);
    }
    return lines;
  });
  expect(compile([...header, ...source].join('\n'))).toEqual([]);
}, 30_000);

it('has exactly the values the API lists', () => {
  const source = Object.entries(cases.values).flatMap(([name, values]) => {
    const union = values.map((value) => JSON.stringify(value)).join(' | ');
    return [
      `const missing${name}: Record<${union}, true> = {} as Record<supdesk.${name}, true>;`,
      `const extra${name}: Record<supdesk.${name}, true> = {} as Record<${union}, true>;`,
    ];
  });
  expect(compile([...header, ...source].join('\n'))).toEqual([]);
}, 30_000);
