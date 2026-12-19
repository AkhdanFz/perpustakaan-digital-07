import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  ParseIntPipe,
} from '@nestjs/common';
import { MembersService, type Member } from './members.service';

/**
 * Controller untuk menangani endpoint REST API data Anggota.
 */
@Controller('members')
export class MembersController {
  constructor(private readonly membersService: MembersService) {}

  /**
   * GET /members - Mengambil semua anggota.
   */
  @Get()
  findAll(): Member[] {
    return this.membersService.findAll();
  }

  /**
   * GET /members/:id - Mengambil detail anggota berdasarkan ID.
   */
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Member {
    return this.membersService.findOne(id);
  }

  /**
   * POST /members - Menambahkan anggota baru.
   */
  @Post()
  create(@Body() body: Omit<Member, 'id'>): Member {
    return this.membersService.create(body);
  }
}