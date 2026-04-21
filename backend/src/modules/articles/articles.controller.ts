import {
  Controller, Get, Post, Put, Patch, Delete, Body, Param, Query,
  UseGuards, HttpCode, HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { ArticlesService } from './articles.service';
import { CreateArticleDto } from './dto/create-article.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { UserRole } from '../users/entities/user.entity';
import { ArticleStatus } from './enums/article-status.enum';

@ApiTags('Articles')
@Controller('articles')
export class ArticlesController {
  constructor(private readonly articlesService: ArticlesService) {}

  // PUBLIC: List published articles
  @Get()
  @ApiOperation({ summary: 'List artikel published (publik)' })
  @ApiQuery({ name: 'categoryId', required: false })
  @ApiQuery({ name: 'categorySlug', required: false })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  @ApiQuery({ name: 'sortBy', required: false, enum: ['newest', 'popular'] })
  findPublished(
    @Query('categoryId') categoryId?: string,
    @Query('categorySlug') categorySlug?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('sortBy') sortBy?: 'newest' | 'popular',
  ) {
    return this.articlesService.findPublished({ categoryId, categorySlug, page, limit, sortBy });
  }

  // PUBLIC: Article by slug
  @Get('slug/:slug')
  @ApiOperation({ summary: 'Detail artikel by slug (publik)' })
  findBySlug(@Param('slug') slug: string) {
    return this.articlesService.findBySlug(slug);
  }

  // ADMIN: All articles with filter
  @Get('admin/all')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List semua artikel (CMS, Auth)' })
  @ApiQuery({ name: 'status', required: false, enum: ArticleStatus })
  @ApiQuery({ name: 'categoryId', required: false })
  @ApiQuery({ name: 'categorySlug', required: false })
  @ApiQuery({ name: 'authorId', required: false })
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'sortBy', required: false, enum: ['newest', 'oldest', 'popular', 'alphabetical'] })
  @ApiQuery({ name: 'filter', required: false, enum: ['expired', 'active'] })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  findAll(
    @Query('status') status?: ArticleStatus,
    @Query('categoryId') categoryId?: string,
    @Query('categorySlug') categorySlug?: string,
    @Query('authorId') authorId?: string,
    @Query('search') search?: string,
    @Query('sortBy') sortBy?: 'newest' | 'oldest' | 'popular' | 'alphabetical',
    @Query('filter') filter?: 'expired' | 'active',
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.articlesService.findAll({ 
      status, categoryId, categorySlug, authorId, search, sortBy, filter, page, limit 
    });
  }

  // ADMIN: Get article by id
  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Detail artikel by ID (Auth)' })
  findById(@Param('id') id: string) {
    return this.articlesService.findById(id);
  }

  // AUTH: Create article
  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Buat artikel baru (Auth)' })
  create(@Body() dto: CreateArticleDto, @CurrentUser() user: any) {
    return this.articlesService.create(dto, user);
  }

  // AUTH: Update article
  @Put(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update artikel (Auth)' })
  update(@Param('id') id: string, @Body() dto: CreateArticleDto, @CurrentUser() user: any) {
    return this.articlesService.update(id, dto, user);
  }

  // AUTH: Update status
  @Patch(':id/status')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Ubah status artikel (Auth)' })
  updateStatus(
    @Param('id') id: string,
    @Body('status') status: ArticleStatus,
    @Body('note') note: string,
    @CurrentUser() user: any,
  ) {
    return this.articlesService.updateStatus(id, status, user, note);
  }

  // AUTH: Delete (soft)
  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Soft delete artikel (Auth)' })
  softDelete(@Param('id') id: string, @CurrentUser() user: any) {
    return this.articlesService.softDelete(id, user);
  }

  // AUTH: Get revisions
  @Get(':id/revisions')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Riwayat revisi artikel (Auth)' })
  getRevisions(@Param('id') id: string) {
    return this.articlesService.getRevisions(id);
  }
}
