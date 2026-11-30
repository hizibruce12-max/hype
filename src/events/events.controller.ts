import { mkdirSync, writeFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { randomUUID } from 'node:crypto';
import {
   BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Query,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AuthGuard } from '../auth/guards/auth.guard.js';
import { PublicUser } from '../users/user.js';
import { CreateEventDto } from './dto/create-event.dto.js';
import { UpdateEventDto } from './dto/update-event.dto.js';
import { EventsService } from './events.service.js';

interface UploadedImage {
  buffer: Buffer;
  originalname: string;
  mimetype: string;
}

@Controller('events')
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Post()
  @UseGuards(AuthGuard)
  create(
    @Req() request: { user: PublicUser },
    @Body() createEventDto: CreateEventDto,
  ) {
    return this.eventsService.create(createEventDto, request.user);
  }

  @Post('images')
  @UseGuards(AuthGuard)
  @UseInterceptors(
    FileInterceptor('image', {
      limits: { fileSize: 5 * 1024 * 1024 },
      fileFilter: (_request, file, callback) => {
        if (!file.mimetype.startsWith('image/')) {
          callback(new BadRequestException('Choose an image file'), false);
          return;
        }
        callback(null, true);
      },
    }),
  )
  uploadImage(@UploadedFile() file?: UploadedImage) {
    if (!file) {
      throw new BadRequestException('Choose an image file');
    }

    const extension = extname(file.originalname).toLowerCase() || '.img';
    const filename = `${randomUUID()}${extension}`;
    const directory = join(process.cwd(), 'uploads');
    mkdirSync(directory, { recursive: true });
    writeFileSync(join(directory, filename), file.buffer);
    return { image: `/uploads/${filename}` };
  }

  @Get()
  findAll() {
    return this.eventsService.findAll();
  }

@Get('search')
searchEvents(@Query('keyword') keyword: string) {
  return this.eventsService.searchEvents(keyword);
}

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.eventsService.findOne(id);
  }
  

  @Patch(':id')
  @UseGuards(AuthGuard)
  update(
    @Req() request: { user: PublicUser },
    @Param('id') id: string,
    @Body() updateEventDto: UpdateEventDto,
  ) {
    return this.eventsService.update(id, updateEventDto, request.user.id);
  }

  @Put(':id')
  @UseGuards(AuthGuard)
  replace(
    @Req() request: { user: PublicUser },
    @Param('id') id: string,
    @Body() createEventDto: CreateEventDto,
  ) {
    return this.eventsService.replace(id, createEventDto, request.user.id);
  }

  @Delete(':id')
  @UseGuards(AuthGuard)
  remove(@Req() request: { user: PublicUser }, @Param('id') id: string) {
    return this.eventsService.remove(id, request.user.id);
  }
}
