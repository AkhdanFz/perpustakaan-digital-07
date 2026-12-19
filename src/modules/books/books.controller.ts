import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  ParseIntPipe,
} from '@nestjs/common';
import { BooksService, type Book } from './books.service';

/**
 * Controller untuk menangani endpoint REST API data Buku.
 */
@Controller('books')
export class BooksController {
  constructor(private readonly booksService: BooksService) {}

  /**
   * GET /books - Mengambil semua data buku.
   */
  @Get()
  findAll(): Book[] {
    return this.booksService.findAll();
  }

  /**
   * GET /books/:id - Mengambil detail buku berdasarkan ID.
   */
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Book {
    return this.booksService.findOne(id);
  }

  /**
   * POST /books - Menambahkan buku baru.
   */
  @Post()
  create(@Body() body: Omit<Book, 'id'>): Book {
    return this.booksService.create(body);
  }
}