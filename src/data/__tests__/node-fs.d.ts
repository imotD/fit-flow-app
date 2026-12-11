// Ambient shim minimal `node:fs` (proyek tidak memasang @types/node).
declare module 'node:fs' {
  export function readFileSync(path: URL | string, encoding: 'utf8'): string;
  export function readFileSync(path: URL | string): Uint8Array;
  export function existsSync(path: URL | string): boolean;
}

declare const process: { cwd(): string };
