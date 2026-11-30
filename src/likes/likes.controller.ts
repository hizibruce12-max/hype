
import {
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '../auth/guards/auth.guard.js';
import { PublicUser } from '../users/user.js';
import { LikesService } from './likes.service.js';

@Controller('events')
export class LikesController {
  constructor(private readonly likesService: LikesService) {}

  @Post(':eventId/like')
  @UseGuards(AuthGuard)
  likeEvent(
    @Param('eventId') eventId: string,
    @Req() request: { user: PublicUser },
  ) {
    return this.likesService.likeEvent(eventId, request.user.id);
  }

  @Delete(':eventId/like')
  @UseGuards(AuthGuard)
  unlikeEvent(
    @Param('eventId') eventId: string,
    @Req() request: { user: PublicUser },
  ) {
    return this.likesService.unlikeEvent(eventId, request.user.id);
  }

  @Get(':eventId/likes')
  getEventLikes(@Param('eventId') eventId: string) {
    return this.likesService.getEventLikes(eventId);
  }
  // Get all likes belonging to an event
@Get(':eventId/likes/list')
getLikesForEvent(@Param('eventId') eventId: string) {
  return this.likesService.getLikesForEvent(eventId);
}
  // Check whether the logged-in user has liked this event
@Get(':eventId/liked')
@UseGuards(AuthGuard)
checkUserLike(
  @Param('eventId') eventId: string,
  @Req() request: { user: PublicUser },
) {
  return {
    liked: this.likesService.hasUserLiked(eventId, request.user.id),
  };
}
}
