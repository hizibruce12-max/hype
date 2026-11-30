import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

export class TsCollection<T> {
  constructor(
    private readonly fileName: string,
    private readonly exportName: string,
  ) {}

  read(): T[] {
    const path = this.path();
    if (!existsSync(path)) {
      this.write([]);
      return [];
    }

    const source = readFileSync(path, 'utf8');
    const match = source.match(/=\s*(\[[\s\S]*\])\s*;?\s*$/);
    if (!match) {
      return [];
    }

    return JSON.parse(match[1]) as T[];
  }

  write(items: T[]): void {
    const path = this.path();
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(
      path,
      `export const ${this.exportName} = ${JSON.stringify(items, null, 2)};\n`,
      'utf8',
    );
  }

  private path(): string {
    return join(process.cwd(), 'data', this.fileName);
  }
}
