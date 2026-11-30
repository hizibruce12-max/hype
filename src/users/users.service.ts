import { ConflictException, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { TsCollection } from '../storage/ts-collection.js';
import { PublicUser, User } from './user.js';

@Injectable()
export class UsersService {
  private readonly users = new TsCollection<User>('users.ts', 'users');

  findAll(): PublicUser[] {
    return this.users.read().map((user) => this.toPublic(user));
  }

  findById(id: string): User | undefined {
    return this.users.read().find((user) => user.id === id);
  }

  findByUsername(username: string): User | undefined {
    const normalized = username.trim().toLowerCase();
    return this.users.read().find(
      (user) => user.username.trim().toLowerCase() === normalized,
    );
  }

  create(username: string, passwordHash: string): User {
    const normalized = username.trim();
    const users = this.users.read();
    if (
      users.some(
        (user) => user.username.trim().toLowerCase() === normalized.toLowerCase(),
      )
    ) {
      throw new ConflictException('Username already exists');
    }

    const now = new Date().toISOString();
    const user: User = {
      id: randomUUID(),
      username: normalized,
      password: passwordHash,
      createdAt: now,
      updatedAt: now,
    };
    users.push(user);
    this.users.write(users);
    return user;
  }

  toPublic(user: User): PublicUser {
    return {
      id: user.id,
      username: user.username,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}
