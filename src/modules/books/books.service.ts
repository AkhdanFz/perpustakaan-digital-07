import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';

/**
 * Kontrak tipe data entitas Buku.
 */
export interface Book {
  id: number;
  title: string;
  author: string;
  isbn: string;
  stock: number;
}

/**
 * Service pengelola data dan logika bisnis Buku secara in-memory.
 */
@Injectable()
export class BooksService {
  private readonly logger = new Logger(BooksService.name);

  // Data awal in-memory untuk memudahkan pengujian
  private books: Book[] = [
    {
      id: 1,
      title: 'Clean Architecture',
      author: 'Robert C. Martin',
      isbn: '978-0134494166',
      stock: 4,
    },
    {
      id: 2,
      title: 'Designing Data-Intensive Applications',
      author: 'Martin Kleppmann',
      isbn: '978-1449373320',
      stock: 2,
    },
  ];

  private nextId = 3;

  /**
   * Mengambil seluruh daftar buku.
   */
  findAll(): Book[] {
    this.logger.log('Mengambil seluruh daftar buku');
    return this.books;
  }

  /**
   * Mencari buku berdasarkan ID; melempar 404 jika tidak ditemukan.
   */
  findOne(id: number): Book {
    const book = this.books.find((item) => item.id === id);
    if (!book) {
      this.logger.warn(`Buku dengan id ${id} tidak ditemukan`);
      throw new NotFoundException(`Buku dengan id ${id} tidak ditemukan`);
    }
    return book;
  }

  /**
   * Menambahkan buku baru setelah validasi input dasar.
   */
  create(data: Omit<Book, 'id'>): Book {
    if (!data.title?.trim() || !data.author?.trim() || !data.isbn?.trim()) {
      throw new BadRequestException('Title, author, dan isbn wajib diisi');
    }
    if (!Number.isInteger(data.stock) || data.stock < 0) {
      throw new BadRequestException('Stock harus bilangan bulat >= 0');
    }

    const newBook: Book = {
      id: this.nextId++,
      title: data.title.trim(),
      author: data.author.trim(),
      isbn: data.isbn.trim(),
      stock: data.stock,
    };

    this.books.push(newBook);
    this.logger.log(`Buku baru ditambahkan: [${newBook.id}] ${newBook.title}`);
    return newBook;
  }

  /**
   * Mengurangi stok buku saat dipinjam (dipanggil oleh LoansService via DI).
   */
  decreaseStock(id: number, qty = 1): Book {
    const book = this.findOne(id);
    if (book.stock < qty) {
      throw new BadRequestException(
        `Stok buku "${book.title}" tidak cukup. Tersedia: ${book.stock}`,
      );
    }
    book.stock -= qty;
    this.logger.log(
      `Stok buku id ${id} dikurangi ${qty} -> sisa stok: ${book.stock}`,
    );
    return book;
  }

  /**
   * Menambah stok buku kembali saat pengembalian (dipanggil oleh LoansService via DI).
   */
  increaseStock(id: number, qty = 1): Book {
    const book = this.findOne(id);
    book.stock += qty;
    this.logger.log(
      `Stok buku id ${id} ditambah ${qty} -> stok sekarang: ${book.stock}`,
    );
    return book;
  }
}