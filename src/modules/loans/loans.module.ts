import { Module } from '@nestjs/common';
import { LoansController } from './loans.controller';
import { LoansService } from './loans.service';
import { BooksModule } from '../books/books.module';
import { MembersModule } from '../members/members.module';

/**
 * Module fitur Loans; mengimpor BooksModule dan MembersModule agar
 * LoansService dapat meng-inject BooksService dan MembersService.
 */
@Module({
  imports: [BooksModule, MembersModule],
  controllers: [LoansController],
  providers: [LoansService],
})
export class LoansModule {}