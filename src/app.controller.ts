import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Controller, Get, Header } from '@nestjs/common';

function eventsPagePath(): string {
  const candidates = [
    join(import.meta.dirname, 'public', 'index.html'),
    join(import.meta.dirname, '..', 'src', 'public', 'index.html'),
  ];
  const found = candidates.find((path) => existsSync(path));
  if (!found) {
    throw new Error('Events page was not found');
  }
  return found;
}

@Controller()
export class AppController {
  @Get()
  @Header('Content-Type', 'text/html; charset=utf-8')
  @Header('Cache-Control', 'no-store')
  home(): string {
    return readFileSync(eventsPagePath(), 'utf8');
  }
}
