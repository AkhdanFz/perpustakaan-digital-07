import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  ParseIntPipe,
} from '@nestjs/common';
import {
  LoansService,
  type Loan,
  type CreateLoanInput,
} from './loans.service';

/**
 * Controller untuk menangani endpoint peminjaman dan pengembalian buku.
 */
@Controller('loans')
export class LoansController {
  constructor(private readonly loansService: LoansService) {}

  /**
   * GET /loans - Mengambil semua data peminjaman.
   */
  @Get()
  findAll(): Loan[] {
    return this.loansService.findAll();
  }

  /**
   * GET /loans/member/:memberId/active - Melihat daftar peminjaman aktif per member.
   */
  @Get('member/:memberId/active')
  findActiveByMember(
    @Param('memberId', ParseIntPipe) memberId: number,
  ): Loan[] {
    return this.loansService.findActiveByMember(memberId);
  }

  /**
   * POST /loans - Membuat transaksi peminjaman baru.
   */
  @Post()
  create(@Body() dto: CreateLoanInput): Loan {
    return this.loansService.create(dto);
  }

  /**
   * PATCH /loans/:id/return - Mengembalikan buku dan menambah stok kembali.
   */
  @Patch(':id/return')
  returnBook(@Param('id', ParseIntPipe) id: number): Loan {
    return this.loansService.returnBook(id);
  }
}