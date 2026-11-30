
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Req,
  UseGuards,
} from '@nestjs/common';

import { CommentsService } from './comments.service.js';
import { AuthGuard } from '../auth/guards/auth.guard.js';

import { CreateCommentDto } from './dto/create-comment.dto.js';
import { UpdateCommentDto } from './dto/update-comment.dto.js';

@Controller('comments')
export class CommentsController {
  constructor(
    private readonly commentsService: CommentsService,
  ) {}

  // Get all comments and replies for a specific event
  @Get(':eventId')
  findAll(
    @Param('eventId') eventId: string,
  ) {
    return this.commentsService.findAllByEvent(eventId);
  }

  // Create a comment or reply
  @Post(':eventId')
  @UseGuards(AuthGuard)
  create(
    @Param('eventId') eventId: string,
    @Body() dto: CreateCommentDto,
    @Req() req: any,
  ) {
    return this.commentsService.createComment(
      eventId,
      req.user.id,
      req.user.username,
      dto.content,
      dto.parentId ?? null,
    );
  }

  // Update your own comment
  @Patch(':commentId')
  @UseGuards(AuthGuard)
  update(
    @Param('commentId') commentId: string,
    @Body() dto: UpdateCommentDto,
    @Req() req: any,
  ) {
    return this.commentsService.updateComment(
      commentId,
      req.user.id,
      dto.content,
    );
  }

  // Delete your own comment and all its replies
  @Delete(':commentId')
  @UseGuards(AuthGuard)
  remove(
    @Param('commentId') commentId: string,
    @Req() req: any,
  ) {
    return this.commentsService.deleteComment(
      commentId,
      req.user.id,
    );
  }
}
