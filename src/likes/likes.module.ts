
import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { EventsModule } from '../events/events.module.js';
import { LikesController } from './likes.controller.js';
import { LikesService } from './likes.service.js';

// Organizes the Likes feature and provides access to the event functionality.
@Module({
  imports: [AuthModule, EventsModule], // Allows LikesService to use EventsService and guards to authenticate users.
  controllers: [LikesController], // Registers the controller that handles Like requests.
  providers: [LikesService], // Registers the service that contains Like business logic.
  exports: [LikesService], // Makes LikesService available to other modules if needed.
})
export class LikesModule {}
