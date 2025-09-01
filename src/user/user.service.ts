import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { Role, User } from '@prisma/client';

type PublicUser = {
  id: string;
  email: string;
  name: string | null;
  role: Role;
  avatarUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
  lastActiveAt: Date | null;
  isActive: boolean;
};

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  private readonly publicUserSelect = {
    id: true,
    email: true,
    name: true,
    role: true,
    avatarUrl: true,
    createdAt: true,
    updatedAt: true,
    lastActiveAt: true,
    isActive: true,
  };

  // Helper: Prisma user → PublicUser
  private mapToPublicUser(user: any): PublicUser {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return {
      ...user,
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      role: user.role as Role,
    };
  }

  // ---------- FIND BY EMAIL ----------
  async findByEmail(email: string): Promise<PublicUser | null> {
    const user = await this.prisma.user.findUnique({
      where: { email },
      select: this.publicUserSelect,
    });
    return user ? this.mapToPublicUser(user) : null;
  }

  // ---------- CREATE USER ----------
  async createUser(data: {
    name: string;
    email: string;
    password: string;
    role: string;
  }) {
    const { name, email, password, role } = data;

    const existingUser = await this.prisma.user.findUnique({
      where: { email },
    });
    if (existingUser) throw new ConflictException('Email already registered');

    const passwordHash = await bcrypt.hash(password, 10);

    const createdUser = await this.prisma.user.create({
      data: { name, email, passwordHash, role: role as Role },
      select: this.publicUserSelect,
    });

    return this.mapToPublicUser(createdUser);
  }

  // ---------- VALIDATE USER (login) ----------
  async validateUser(email: string, password: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
      select: {
        ...this.publicUserSelect,
        passwordHash: true,
        refreshTokenHash: true,
      },
    });

    if (!user || !user.passwordHash) return null;

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) return null;

    return user;
  }

  // ---------- GET ALL USERS ----------
  async getAllUsers(): Promise<PublicUser[]> {
    const users = await this.prisma.user.findMany({
      select: this.publicUserSelect,
    });
    return users.map((u) => this.mapToPublicUser(u));
  }

  // ---------- UPDATE USER ----------
  async updateUser(
    id: string,
    data: {
      name?: string;
      avatarUrl?: string;
      role?: string;
      isActive?: boolean;
    },
  ): Promise<PublicUser> {
    const updateData = {
      ...data,
      role: data.role ? (data.role as Role) : undefined,
    };

    try {
      const updated = await this.prisma.user.update({
        where: { id },
        data: updateData,
        select: this.publicUserSelect,
      });
      return this.mapToPublicUser(updated);
    } catch {
      throw new NotFoundException('User not found');
    }
  }

  // ---------- DELETE USER ----------
  async deleteUser(id: string): Promise<PublicUser> {
    try {
      const deleted = await this.prisma.user.delete({
        where: { id },
        select: this.publicUserSelect,
      });
      return this.mapToPublicUser(deleted);
    } catch {
      throw new NotFoundException('User not found');
    }
  }

  // ---------- UPDATE REFRESH TOKEN (AuthService use) ----------
  async updateRefreshToken(userId: string, refreshTokenHash: string | null) {
    return this.prisma.user.update({
      where: { id: userId },
      data: { refreshTokenHash },
    });
  }

  // ---------- FIND BY ID WITH REFRESH TOKEN ----------
  async findByIdWithRefreshToken(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        ...this.publicUserSelect,
        refreshTokenHash: true,
      },
    });
    return user ? this.mapToPublicUser(user) : null;
  }
}
