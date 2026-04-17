import jwt from 'jsonwebtoken';
import { prisma } from './prisma.service';
import * as bcrypt from 'bcryptjs';
import { RegisterDto, LoginDto } from './dto/auth.dto';
import { User, Plan, Role } from '@prisma/client'; // Import User, Plan, Role for type safety
export class AuthService {
  static async register(dto: RegisterDto) {
    const exists = await prisma.user.findUnique({ where: { email: dto.email } });
    if (exists) throw new Error('User already exists');

    const hashedPassword = await bcrypt.hash(dto.password, 12);
    const user = await prisma.user.create({
      data: {
        email: dto.email,
        name: dto.name,
        password_hash: hashedPassword,
        role: dto.role || 'USER',
      },
    });

    return this.generateToken(user);
  }

  static async login(dto: LoginDto) {
    const user = await prisma.user.findUnique({ where: { email: dto.email } });
    if (!user) throw new Error('Invalid credentials');

    const valid = await bcrypt.compare(dto.password, user.password_hash);
    if (!valid) throw new Error('Invalid credentials');

    return this.generateToken(user);
  }

  static generateToken(user: User) { // Type user as Prisma User model
    const payload = { sub: user.id, userId: user.id, email: user.email, role: user.role, plan: user.plan };
    const token = jwt.sign(payload, process.env.JWT_SECRET || 'secret', { expiresIn: '1d' });
    
    return {
      access_token: token,
      user: { id: user.id, email: user.email, name: user.name, role: user.role, plan: user.plan }, // Ensure all fields are present and typed
    };
  }

  static async getMe(userId: string) {
    return prisma.user.findUnique({ where: { id: userId }, select: { id: true, email: true, name: true, role: true, plan: true } });
  }
}