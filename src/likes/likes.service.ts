import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { TsCollection } from '../storage/ts-collection.js';
import { EventsService } from '../events/events.service.js';


export interface Like {
  id: string;
  userId: string;
  eventId: string;
  createdAt: string;
}

@Injectable()
export class LikesService {
  private readonly likes = new TsCollection<Like>('likes.ts', 'likes');

  constructor(private readonly eventsService: EventsService) {}

  likeEvent(eventId: string, userId: string): Like {
    // Check whether the event exists
    this.eventsService.findOne(eventId);

    const likes = this.likes.read();

    // Check whether this user already liked this event
    const existingLike = likes.find(
      (like) => like.eventId === eventId && like.userId === userId,
    );

    if (existingLike) {
      throw new ConflictException('You already liked this event');
    }

    const like: Like = {
      id: randomUUID(),
      userId,
      eventId,
      createdAt: new Date().toISOString(),
    };

    likes.push(like);
    this.likes.write(likes);

    return like;
  }

  unlikeEvent(eventId: string, userId: string): { message: string } {
    this.eventsService.findOne(eventId);
    const likes = this.likes.read();

    const index = likes.findIndex(
      (like) => like.eventId === eventId && like.userId === userId,
    );

    if (index === -1) {
      throw new NotFoundException('Like not found');
    }

    likes.splice(index, 1);
    this.likes.write(likes);

    return { message: 'Event unliked successfully' };
  }
// Check whether a specific user has liked a specific event
hasUserLiked(eventId: string, userId: string): boolean {
  const likes = this.likes.read();

  return likes.some(
    (like) => like.eventId === eventId && like.userId === userId,
  );
}
// Get all likes for an event
getLikesForEvent(eventId: string): Like[] {
  this.eventsService.findOne(eventId);

  return this.likes.read().filter(
    (like) => like.eventId === eventId,
  );
}
  getEventLikes(eventId: string) {
    this.eventsService.findOne(eventId);

    const likes = this.likes.read().filter(
      (like) => like.eventId === eventId,
    );

    return {
      eventId,
      totalLikes: likes.length,
    };
  }
}
