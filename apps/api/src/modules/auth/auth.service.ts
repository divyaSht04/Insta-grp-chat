import { ConflictException, Injectable } from '@nestjs/common';
import * as argon2 from 'argon2';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  async register(email: string, password: string, displayName: string) {
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ConflictException('An account with this email already exists');
    }

    const passwordHash = await argon2.hash(password);

    return this.prisma.user.create({
      data: {
        email,
        passwordHash,
        profile: { create: { displayName } },
      },
      select: {
        id: true,
        email: true,
        createdAt: true,
        profile: { select: { displayName: true, avatarUrl: true } },
      },
    });
  }
}
