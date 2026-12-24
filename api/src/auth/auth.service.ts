import { ConflictException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import * as bcrypt from 'bcryptjs';
import { Model } from 'mongoose';
import { User } from '../users/user.schema';
import { RegisterDto } from './register.dto';

@Injectable()
export class AuthService {
  constructor(@InjectModel(User.name) private users: Model<User>) {}

  async register(dto: RegisterDto) {
    const passwordHash = await bcrypt.hash(dto.password, 10);
    try {
      const user = await this.users.create({ email: dto.email, passwordHash });
      return { id: user.id, email: user.email, role: user.role };
    } catch (e: any) {
      if (e.code === 11000)
        throw new ConflictException('Email already registered');
      throw e;
    }
  }
}
