import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { BooksService } from '../books/books.service';
import { MembersService } from '../members/members.service';

/**
 * Kontrak tipe data transaksi Peminjaman Buku.
 * returnDate bernilai null selama peminjaman masih aktif, dan terisi ISO string saat dikembalikan.
 */
export interface Loan {
  id: number;
  bookId: number;
  memberId: number;
  loanDate: string;
  returnDate: string | null;
}

export interface CreateLoanInput {
  bookId: number;
  memberId: number;
}

const MAX_ACTIVE_LOANS_PER_MEMBER = 3;

/**
 * Service pengelola transaksi peminjaman dan pengembalian buku.
 * Mengakses BooksService dan MembersService melalui Dependency Injection.
 */
@Injectable()
export class LoansService {
  private readonly logger = new Logger(LoansService.name);
  private loans: Loan[] = [];
  private nextId = 1;

  constructor(
    private readonly booksService: BooksService,
    private readonly membersService: MembersService,
  ) {}

  /**
   * Mengambil seluruh riwayat/data peminjaman.
   */
  findAll(): Loan[] {
    this.logger.log('Mengambil seluruh data peminjaman');
    return this.loans;
  }

  /**
   * Mengambil daftar peminjaman aktif (returnDate === null) milik member tertentu.
   */
  findActiveByMember(memberId: number): Loan[] {
    this.membersService.findOne(memberId); // Pastikan member ada (404 jika tidak ada)
    const activeLoans = this.loans.filter(
      (loan) => loan.memberId === memberId && loan.returnDate === null,
    );
    this.logger.log(
      `Member id ${memberId} memiliki ${activeLoans.length} peminjaman aktif`,
    );
    return activeLoans;
  }

  /**
   * Membuat transaksi peminjaman baru dengan validasi:
   * 1. Member harus terdaftar (404 jika tidak ada)
   * 2. Buku harus terdaftar dan stok > 0 (404 / 400)
   * 3. Member tidak boleh memiliki lebih dari 3 peminjaman aktif sekaligus (400)
   */
  create(input: CreateLoanInput): Loan {
    const { bookId, memberId } = input;

    if (!Number.isInteger(bookId) || !Number.isInteger(memberId)) {
      throw new BadRequestException('bookId dan memberId harus bilangan bulat');
    }

    // Validasi 1: pastikan member ada
    const member = this.membersService.findOne(memberId);

    // Validasi 2: cek batas maksimal peminjaman aktif per member
    const activeCount = this.loans.filter(
      (loan) => loan.memberId === memberId && loan.returnDate === null,
    ).length;

    if (activeCount >= MAX_ACTIVE_LOANS_PER_MEMBER) {
      this.logger.warn(
        `Member id ${memberId} gagal meminjam: sudah mencapai batas ${MAX_ACTIVE_LOANS_PER_MEMBER} buku aktif`,
      );
      throw new BadRequestException(
        `Member tidak dapat meminjam lebih dari ${MAX_ACTIVE_LOANS_PER_MEMBER} buku aktif sekaligus`,
      );
    }

    // Validasi 3: pastikan buku ada dan stok > 0, lalu kurangi stok
    const book = this.booksService.findOne(bookId);
    if (book.stock <= 0) {
      this.logger.warn(`Gagal meminjam buku id ${bookId}: stok habis`);
      throw new BadRequestException(
        `Stok buku "${book.title}" habis (stok saat ini: ${book.stock})`,
      );
    }

    this.booksService.decreaseStock(bookId, 1);

    const newLoan: Loan = {
      id: this.nextId++,
      bookId,
      memberId,
      loanDate: new Date().toISOString(),
      returnDate: null,
    };

    this.loans.push(newLoan);
    this.logger.log(
      `Peminjaman id ${newLoan.id} dibuat: member "${member.name}" meminjam buku "${book.title}"`,
    );
    return newLoan;
  }

  /**
   * Mengembalikan buku berdasarkan ID peminjaman, mengisi returnDate,
   * dan menambah kembali stok buku melalui BooksService.
   */
  returnBook(loanId: number): Loan {
    const loan = this.loans.find((item) => item.id === loanId);
    if (!loan) {
      throw new NotFoundException(`Data peminjaman dengan id ${loanId} tidak ditemukan`);
    }

    if (loan.returnDate !== null) {
      throw new BadRequestException(
        `Peminjaman dengan id ${loanId} sudah dikembalikan pada ${loan.returnDate}`,
      );
    }

    loan.returnDate = new Date().toISOString();
    this.booksService.increaseStock(loan.bookId, 1);

    this.logger.log(
      `Peminjaman id ${loan.id} dikembalikan (bookId: ${loan.bookId}, memberId: ${loan.memberId})`,
    );
    return loan;
  }
}