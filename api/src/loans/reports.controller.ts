import { Controller, Get, UseGuards } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { AuthGuard } from '@nestjs/passport';
import { Model } from 'mongoose';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { Loan } from './loan.schema';

@Controller('reports')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles('officer', 'admin')
export class ReportsController {
  constructor(@InjectModel(Loan.name) private loans: Model<Loan>) {}

  @Get()
  byStatus() {
    return this.loans.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          amount: { $sum: '$amount' },
          balance: { $sum: '$balance' },
          averageScore: { $avg: '$score' },
        },
      },
      { $sort: { _id: 1 } },
    ]);
  }
}
