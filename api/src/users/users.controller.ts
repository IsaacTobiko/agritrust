import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  Patch,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model } from 'mongoose';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { UpdateRoleDto } from './update-role.dto';
import { User } from './user.schema';

@Controller('users')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles('admin')
export class UsersController {
  constructor(@InjectModel(User.name) private users: Model<User>) {}

  @Get()
  findAll() {
    return this.users.find().select('-passwordHash');
  }

  @Patch(':id/role')
  async updateRole(@Param('id') id: string, @Body() dto: UpdateRoleDto) {
    const user =
      isValidObjectId(id) &&
      (await this.users
        .findByIdAndUpdate(id, { role: dto.role }, { returnDocument: 'after' })
        .select('-passwordHash'));
    if (!user) throw new NotFoundException('User not found');
    return user;
  }
}
