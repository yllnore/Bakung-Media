import {
  Controller, Get, Post, Patch, Delete, Param, Body,
  UseGuards, UseInterceptors, UploadedFile, Query,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { MediaService } from './media.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Media')
@Controller('media')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Get()
  @ApiOperation({ summary: 'List media library (Auth)' })
  findAll(@Query('page') page?: number, @Query('limit') limit?: number) {
    return this.mediaService.findAll(page, limit);
  }

  @Post('upload')
  @UseInterceptors(FileInterceptor('file', { storage: undefined })) // in-memory buffer
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Upload file gambar (Auth)' })
  upload(@UploadedFile() file: Express.Multer.File, @CurrentUser() user: any) {
    return this.mediaService.upload(file, user);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update alt text / caption' })
  update(@Param('id') id: string, @Body() dto: { altText?: string; caption?: string }) {
    return this.mediaService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Soft delete media (Auth)' })
  remove(@Param('id') id: string) {
    return this.mediaService.remove(id);
  }
}
