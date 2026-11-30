import { Test, TestingModule } from '@nestjs/testing';
import { CommentsService } from './comments.service.js';
import { EventsService } from '../events/events.service.js';

describe('CommentsService', () => {
  let service: CommentsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CommentsService,
        { provide: EventsService, useValue: { findOne: () => undefined } },
      ],
    }).compile();

    service = module.get<CommentsService>(CommentsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
