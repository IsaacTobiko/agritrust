import {
  BadRequestException,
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
import { RepayDto } from './repay.dto';

type AuthRequest = { user: { id: string; role: string } };

const CREDIT_LIMIT = 1_000_000;

@Controller('loans')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class LoansController {
  constructor(@InjectModel(Loan.name) private loans: Model<Loan>) {}

  @Post()
  @Roles('customer')
  async apply(@Body() dto: CreateLoanDto, @Req() req: AuthRequest) {
    await this.checkLimit(req.user.id, dto.amount);
    const loan = await this.loans.create({
      ...dto,
      customerId: req.user.id,
      score: await this.getScore(dto),
    });
    const { score, ...result } = loan.toObject();
    return result;
  }

  @Get('mine')
  @Roles('customer')
  mine(@Req() req: AuthRequest) {
    return this.loans.find({ customerId: req.user.id }).select('-score');
  }

  @Get('limit')
  @Roles('customer')
  async limit(@Req() req: AuthRequest) {
    return { available: await this.available(req.user.id) };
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

  @Patch(':id/disburse')
  @Roles('officer', 'admin')
  async disburse(@Param('id') id: string) {
    const approved =
      isValidObjectId(id) &&
      (await this.loans.findOne({ _id: id, status: 'approved' }));
    if (!approved) throw new NotFoundException('Approved loan not found');
    await this.checkLimit(approved.customerId, approved.amount);
    const loan = await this.loans.findOneAndUpdate(
      { _id: id, status: 'approved' },
      { status: 'disbursed', balance: approved.amount },
      { returnDocument: 'after' },
    );
    if (!loan) throw new NotFoundException('Approved loan not found');
    return loan;
  }

  @Post(':id/repayments')
  @Roles('officer', 'admin')
  async repay(@Param('id') id: string, @Body() dto: RepayDto) {
    const loan =
      isValidObjectId(id) &&
      (await this.loans.findOneAndUpdate(
        { _id: id, status: 'disbursed', balance: { $gte: dto.amount } },
        { $inc: { balance: -dto.amount } },
        { returnDocument: 'after' },
      ));
    if (!loan) {
      throw new BadRequestException('Loan not active or amount too high');
    }
    if (loan.balance === 0) {
      loan.status = 'repaid';
      await loan.save();
    }
    return loan;
  }

  private async available(customerId: string) {
    const active = await this.loans.find({ customerId, status: 'disbursed' });
    return CREDIT_LIMIT - active.reduce((sum, loan) => sum + loan.balance, 0);
  }

  private async checkLimit(customerId: string, amount: number) {
    if (amount > (await this.available(customerId))) {
      throw new BadRequestException('Amount is above your available limit');
    }
  }

  private async getScore(dto: CreateLoanDto): Promise<number | undefined> {
    try {
      const res = await fetch(
        `${process.env.ML_URL ?? 'http://127.0.0.1:8000'}/score`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(dto),
          signal: AbortSignal.timeout(3000),
        },
      );
      if (!res.ok) return undefined;
      const data = (await res.json()) as { score: number };
      return data.score;
    } catch {
      return undefined;
    }
  }
}
