import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { TsCollection } from './storage/ts-collection.js';
import { EventsService } from './events/events.service.js';

// Represents one user's saved event.
export interface Favorite {
  id: string;
  userId: string;
  eventId: string;
  createdAt: string;
}

@Injectable()
export class FavoritesService {
  private readonly favorites = new TsCollection<Favorite>(
    'favorites.ts',
    'favorites',
  );

  constructor(private readonly eventsService: EventsService) {}

  // Save an event for a specific user.
  addFavorite(eventId: string, userId: string) {
    this.eventsService.findOne(eventId);

    const favorites = this.favorites.read();

    const existing = favorites.find(
      (favorite) =>
        favorite.eventId === eventId && favorite.userId === userId,
    );

    // Prevent duplicate favorites.
    if (existing) {
      return { message: 'Event is already in your favorites', favorited: true };
    }

    const favorite: Favorite = {
      id: randomUUID(),
      userId,
      eventId,
      createdAt: new Date().toISOString(),
    };

    favorites.push(favorite);
    this.favorites.write(favorites);

    return { message: 'Event added to favorites', favorited: true };
  }

  // Remove an event from a user's favorites.
  removeFavorite(eventId: string, userId: string) {
    const favorites = this.favorites.read();

    const updatedFavorites = favorites.filter(
      (favorite) =>
        !(favorite.eventId === eventId && favorite.userId === userId),
    );

    this.favorites.write(updatedFavorites);

    return { message: 'Event removed from favorites', favorited: false };
  }

  // Get the actual event details for the user's saved events.
  getFavorites(userId: string) {
    const favorites = this.favorites.read().filter(
      (favorite) => favorite.userId === userId,
    );

    return favorites
      .map((favorite) => {
        try {
          return this.eventsService.findOne(favorite.eventId);
        } catch (error) {
          if (error instanceof NotFoundException) return null;
          throw error;
        }
      })
      .filter((event) => event !== null);
  }

  // Check whether a particular event is already saved.
  isFavorite(eventId: string, userId: string): boolean {
    return this.favorites.read().some(
      (favorite) =>
        favorite.eventId === eventId && favorite.userId === userId,
    );
  }
}
