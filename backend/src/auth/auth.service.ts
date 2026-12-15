import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service.js';
import type { AuthUser, JwtPayload } from './auth.types.js';
import { hashPassword, verifyPassword } from './password.js';

/** Hash de relleno para que un email inexistente tarde lo mismo que uno real. */
const DUMMY_HASH = await hashPassword('chaofila-dummy-password');

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async login(
    email: string,
    password: string,
  ): Promise<{ accessToken: string; user: AuthUser }> {
    const admin = await this.prisma.adminUser.findUnique({ where: { email } });
    const valid = await verifyPassword(
      password,
      admin?.passwordHash ?? DUMMY_HASH,
    );
    if (!admin || !valid) {
      throw new UnauthorizedException('Email o contraseña incorrectos');
    }
    const payload: JwtPayload = { sub: admin.id, email: admin.email };
    return {
      accessToken: await this.jwt.signAsync(payload),
      user: { id: admin.id, email: admin.email, name: admin.name },
    };
  }

  /** Valida el token y que el usuario siga existiendo. */
  async verify(token: string): Promise<AuthUser> {
    let payload: JwtPayload;
    try {
      payload = await this.jwt.verifyAsync<JwtPayload>(token);
    } catch {
      throw new UnauthorizedException('Sesión inválida o expirada');
    }
    const admin = await this.prisma.adminUser.findUnique({
      where: { id: payload.sub },
    });
    if (!admin) throw new UnauthorizedException('Sesión inválida o expirada');
    return { id: admin.id, email: admin.email, name: admin.name };
  }
}
