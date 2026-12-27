import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model } from 'mongoose';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { CreateLoanDto } from './create-loan.dto';
import { DecisionDto } from './decision.dto';
import { Loan } from './loan.schema';

type AuthRequest = { user: { id: string; role: string } };

@Controller('loans')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class LoansController {
  constructor(@InjectModel(Loan.name) private loans: Model<Loan>) {}

  @Post()
  @Roles('customer')
  apply(@Body() dto: CreateLoanDto, @Req() req: AuthRequest) {
    return this.loans.create({ ...dto, customerId: req.user.id });
  }

  @Get('mine')
  @Roles('customer')
  mine(@Req() req: AuthRequest) {
    return this.loans.find({ customerId: req.user.id });
  }

  @Get()
  @Roles('officer', 'admin')
  findAll() {
    return this.loans.find();
  }

  @Patch(':id/decision')
  @Roles('officer', 'admin')
  async decide(
    @Param('id') id: string,
    @Body() dto: DecisionDto,
    @Req() req: AuthRequest,
  ) {
    const loan =
      isValidObjectId(id) &&
      (await this.loans.findOneAndUpdate(
        { _id: id, status: 'pending' },
        { status: dto.status, decidedBy: req.user.id },
        { returnDocument: 'after' },
      ));
    if (!loan) throw new NotFoundException('Pending loan not found');
    return loan;
  }
}
