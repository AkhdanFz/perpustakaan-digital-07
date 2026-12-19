import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';

/**
 * Kontrak tipe data entitas Anggota Perpustakaan.
 */
export interface Member {
  id: number;
  name: string;
  email: string;
  memberType: string;
}

/**
 * Service pengelola data dan logika bisnis Anggota secara in-memory.
 */
@Injectable()
export class MembersService {
  private readonly logger = new Logger(MembersService.name);

  private members: Member[] = [
    {
      id: 1,
      name: 'Andi Pratama',
      email: 'andi.pratama@example.com',
      memberType: 'mahasiswa',
    },
    {
      id: 2,
      name: 'Siti Rahma',
      email: 'siti.rahma@example.com',
      memberType: 'dosen',
    },
  ];

  private nextId = 3;

  /**
   * Mengambil seluruh data anggota.
   */
  findAll(): Member[] {
    this.logger.log('Mengambil seluruh daftar anggota');
    return this.members;
  }

  /**
   * Mencari anggota berdasarkan ID; melempar 404 jika tidak ditemukan.
   */
  findOne(id: number): Member {
    const member = this.members.find((item) => item.id === id);
    if (!member) {
      this.logger.warn(`Member dengan id ${id} tidak ditemukan`);
      throw new NotFoundException(`Member dengan id ${id} tidak ditemukan`);
    }
    return member;
  }

  /**
   * Mendaftarkan anggota baru setelah validasi input dasar.
   */
  create(data: Omit<Member, 'id'>): Member {
    if (
      !data.name?.trim() ||
      !data.email?.trim() ||
      !data.memberType?.trim()
    ) {
      throw new BadRequestException('Name, email, dan memberType wajib diisi');
    }

    const newMember: Member = {
      id: this.nextId++,
      name: data.name.trim(),
      email: data.email.trim(),
      memberType: data.memberType.trim(),
    };

    this.members.push(newMember);
    this.logger.log(
      `Member baru terdaftar: [${newMember.id}] ${newMember.name}`,
    );
    return newMember;
  }
}