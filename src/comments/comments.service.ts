import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';

import { randomUUID } from 'node:crypto';

import { TsCollection } from '../storage/ts-collection.js';
import { EventsService } from '../events/events.service.js';
import type { Comment } from './comment.interface.js';

@Injectable()
export class CommentsService {

  // Connect comments to our TypeScript file storage
  private readonly comments = new TsCollection<Comment>(
    'comments.ts',
    'comments',
  );

  // Inject EventsService to verify that events exist
  constructor(
    private readonly eventsService: EventsService,
  ) {}

  // Create a new comment or reply
  async createComment(
    eventId: string,
    userId: string,
    username: string,
    content: string,
    parentId: string | null = null,
  ): Promise<Comment> {

    // Verify that the event exists
    await this.eventsService.findOne(eventId);

    // Validate comment content
    if (!content || !content.trim()) {
      throw new BadRequestException(
        'Comment cannot be empty',
      );
    }

    // Read existing comments
    const comments = await this.comments.read();

    // If this is a reply, verify its parent comment
    if (parentId !== null) {
      const parentComment = comments.find(
        (comment) => comment.id === parentId,
      );

      if (
        !parentComment ||
        parentComment.eventId !== eventId
      ) {
        throw new NotFoundException(
          'Parent comment not found',
        );
      }

      // Prevent replies to other replies
      if (parentComment.parentId !== null) {
        throw new BadRequestException(
          'You can only reply to an original comment',
        );
      }
    }

    // Create the new comment object
    const newComment: Comment = {
      id: randomUUID(),
      eventId,
      userId,
      username,
      content: content.trim(),
      parentId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Add the new comment to the collection
    comments.push(newComment);

    // Save the updated collection
    await this.comments.write(comments);

    return newComment;
  }

  // Retrieve all comments and replies belonging to an event
  async findAllByEvent(eventId: string): Promise<Comment[]> {

    // Verify that the event exists
    await this.eventsService.findOne(eventId);

    // Read all comments
    const comments = await this.comments.read();

    // Return only comments belonging to this event
    return comments
      .filter((comment) => comment.eventId === eventId)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

  // Update an existing comment
  async updateComment(
    commentId: string,
    userId: string,
    content: string,
  ): Promise<Comment> {

    // Validate the new content
    if (!content || !content.trim()) {
      throw new BadRequestException(
        'Comment cannot be empty',
      );
    }

    // Read all comments
    const comments = await this.comments.read();

    // Find the comment to update
    const comment = comments.find(
      (item) => item.id === commentId,
    );

    if (!comment) {
      throw new NotFoundException(
        'Comment not found',
      );
    }

    // Check comment ownership
    if (comment.userId !== userId) {
      throw new ForbiddenException(
        'You can only update your own comments',
      );
    }

    // Update comment content and modification date
    comment.content = content.trim();
    comment.updatedAt = new Date().toISOString();

    // Save changes
    await this.comments.write(comments);

    return comment;
  }

  // Delete a comment and all its direct replies
  async deleteComment(
    commentId: string,
    userId: string,
  ): Promise<{ message: string }> {

    // Read all comments
    const comments = await this.comments.read();

    // Find the comment to delete
    const comment = comments.find(
      (item) => item.id === commentId,
    );

    if (!comment) {
      throw new NotFoundException(
        'Comment not found',
      );
    }

    // Check comment ownership
    if (comment.userId !== userId) {
      throw new ForbiddenException(
        'You can only delete your own comments',
      );
    }

    // Remove the comment and its replies
    const remainingComments = comments.filter(
      (item) =>
        item.id !== commentId &&
        item.parentId !== commentId,
    );

    // Save the updated collection
    await this.comments.write(remainingComments);

    return {
      message: 'Comment and its replies deleted successfully',
    };
  }
}
