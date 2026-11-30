import { Test, TestingModule } from '@nestjs/testing';
import { CommentsController } from './comments.controller.js';
import { CommentsService } from './comments.service.js';
import { AuthGuard } from '../auth/guards/auth.guard.js';

describe('CommentsController', () => {
  let controller: CommentsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CommentsController],
      providers: [
        {
          provide: CommentsService,
          useValue: {
            findAllByEvent: () => [],
            createComment: () => undefined,
            updateComment: () => undefined,
            deleteComment: () => undefined,
          },
        },
        {
          provide: AuthGuard,
          useValue: { canActivate: () => true },
        },
      ],
    })
      .overrideGuard(AuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<CommentsController>(CommentsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
