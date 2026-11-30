
import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { EventsModule } from '../events/events.module.js';

import { CommentsController } from './comments.controller.js';
import { CommentsService } from './comments.service.js';

@Module({
  // Import the modules whose services and guards CommentsModule needs
  imports: [AuthModule, EventsModule],

  controllers: [CommentsController],

  providers: [CommentsService],

  exports: [CommentsService],
})
export class CommentsModule {}
