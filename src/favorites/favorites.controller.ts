import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Req,
  UseGuards,
} from '@nestjs/common';
import { FavoritesService } from './favorites.service.js';
import { AuthGuard } from '../auth/guards/auth.guard.js';

@Controller('favorites')
@UseGuards(AuthGuard)
export class FavoritesController {
  constructor(private readonly favoritesService: FavoritesService) {}

  // Get the logged-in user's favorite events.
  @Get()
  getFavorites(@Req() req: any) {
    return this.favoritesService.getFavorites(req.user.id);
  }

  // Save an event.
  @Post(':eventId')
  addFavorite(
    @Param('eventId') eventId: string,
    @Req() req: any,
  ) {
    return this.favoritesService.addFavorite(eventId, req.user.id);
  }

  // Remove an event from favorites.
  @Delete(':eventId')
  removeFavorite(
    @Param('eventId') eventId: string,
    @Req() req: any,
  ) {
    return this.favoritesService.removeFavorite(eventId, req.user.id);
  }

  // Check whether the event is already saved.
  @Get(':eventId/status')
  checkFavorite(
    @Param('eventId') eventId: string,
    @Req() req: any,
  ) {
    return {
      favorited: this.favoritesService.isFavorite(
        eventId,
        req.user.id,
      ),
    };
  }
}
