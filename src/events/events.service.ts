  import {
    BadRequestException,
    ForbiddenException,
    Injectable,
    NotFoundException,
  } from '@nestjs/common';
  import { randomUUID } from 'node:crypto';
  import { TsCollection } from '../storage/ts-collection.js';
  import { PublicUser } from '../users/user.js';
  import { CreateEventDto } from './dto/create-event.dto.js';
  import { UpdateEventDto } from './dto/update-event.dto.js';
  import type { Like } from '../likes/likes.service.js';
  import type { Comment } from '../comments/comment.interface.js';

  export interface Event {
    id: string;
    name: string;
    description: string;
    image: string;
    startDate: string;
    endDate: string;
    location: string;
    price: number;
    createdBy: string;
    createdByUsername: string;
  }

  @Injectable()
  export class EventsService {
    private readonly events = new TsCollection<Event>('events.ts', 'events');

    create(createEventDto: CreateEventDto, owner: PublicUser): Event {
      this.assertDateRange(createEventDto.startDate, createEventDto.endDate);
      const event: Event = {
        id: randomUUID(),
        name: createEventDto.name,
        description: createEventDto.description,
        image: createEventDto.image,
        startDate: createEventDto.startDate,
        endDate: createEventDto.endDate,
        location: createEventDto.location,
        price: createEventDto.price,
        createdBy: owner.id,
        createdByUsername: owner.username,
      };
      const events = this.events.read();
      events.push(event);
      this.events.write(events);
      return event;
    }

    findAll(): Event[] {
      return this.events.read();
    }

    findOne(id: string): Event {
      const event = this.events.read().find((item) => item.id === id);
      if (!event) {
        throw new NotFoundException(`Event with id "${id}" was not found`);
      }
      return event;
    }

    searchEvents(keyword: string): Event[] {
      if (!keyword || !keyword.trim()) {
        throw new BadRequestException('Search keyword is required');
      }

      const events = this.events.read();

      const searchTerm = keyword.trim().toLowerCase();

      return events.filter(
        (event) =>
          event.name.toLowerCase().includes(searchTerm) ||
          event.description.toLowerCase().includes(searchTerm) ||
          event.location.toLowerCase().includes(searchTerm),
      );
    }

    update(id: string, updateEventDto: UpdateEventDto, userId: string): Event {
      return this.save(id, updateEventDto, userId);
    }

    replace(id: string, createEventDto: CreateEventDto, userId: string): Event {
      return this.save(id, createEventDto, userId);
    }

    remove(id: string, userId: string): { message: string } {
      const events = this.events.read(); // read returns a copy of the array, so we can modify it without affecting the original
      const index = events.findIndex((event) => event.id === id);
      if (index === -1) {
        throw new NotFoundException(`Event with id "${id}" was not found`);
      }
      this.assertOwner(events[index], userId);
      events.splice(index, 1);
      this.events.write(events);

      const likes = new TsCollection<Like>('likes.ts', 'likes');
      likes.write(likes.read().filter((like) => like.eventId !== id));

      const comments = new TsCollection<Comment>('comments.ts', 'comments');
      comments.write(comments.read().filter((comment) => comment.eventId !== id));

      return { message: `Event with id "${id}" was deleted` };
    }

    private save(id: string, changes: UpdateEventDto, userId: string): Event {
      const events = this.events.read();
      const event = events.find((event) => event.id === id);
      if (!event) {
        throw new NotFoundException(`Event with id "${id}" was not found`);
      }
      this.assertOwner(event, userId);

      const next = { ...event, ...changes };
      this.assertDateRange(next.startDate, next.endDate);
      Object.assign(event, changes);
      this.events.write(events);
      return event;
    }

    private assertOwner(event: Event, userId: string): void {
    if (event.createdBy !== userId) {
      throw new ForbiddenException('You can only change events you created');
    }
  }

  private assertDateRange(startDate: string, endDate: string): void {
    const start = new Date(startDate).getTime();
    const end = new Date(endDate).getTime();
    if (!Number.isFinite(start) || !Number.isFinite(end)) {
      throw new BadRequestException('Start and end dates must be valid');
    }
    if (end < start) {
      throw new BadRequestException(
        'endDate must be the same as or after startDate',
      );
    }
  }
}
