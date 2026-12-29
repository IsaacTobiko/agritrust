import {
  BadRequestException,
  Body,
  Controller,
  HttpCode,
  NotFoundException,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { AuthGuard } from '@nestjs/passport';
import { isValidObjectId, Model } from 'mongoose';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { Loan } from '../loans/loan.schema';
import { MpesaService } from './mpesa.service';
import { Payment } from './payment.schema';
import { StkDto } from './stk.dto';

@Controller('payments')
export class PaymentsController {
  constructor(
    @InjectModel(Loan.name) private loans: Model<Loan>,
    @InjectModel(Payment.name) private payments: Model<Payment>,
    private mpesa: MpesaService,
    private config: ConfigService,
  ) {}

  @Post('loans/:id/stk')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('customer')
  async pay(
    @Param('id') id: string,
    @Body() dto: StkDto,
    @Req() req: { user: { id: string } },
  ) {
    const loan =
      isValidObjectId(id) &&
      (await this.loans.findOne({
        _id: id,
        customerId: req.user.id,
        status: 'disbursed',
      }));
    if (!loan) throw new NotFoundException('Active loan not found');
    if (dto.amount > loan.balance) {
      throw new BadRequestException('Amount is above the balance');
    }
    const checkoutRequestId = await this.mpesa.stkPush(dto.phone, dto.amount);
    await this.payments.create({
      checkoutRequestId,
      loanId: id,
      amount: dto.amount,
    });
    return { message: 'Check your phone', checkoutRequestId };
  }

  @Post('callback/:secret')
  @HttpCode(200)
  async callback(@Param('secret') secret: string, @Body() body: any) {
    if (secret !== this.config.getOrThrow<string>('MPESA_CALLBACK_SECRET')) {
      throw new NotFoundException();
    }
    const result = body?.Body?.stkCallback;
    if (typeof result?.CheckoutRequestID !== 'string') {
      throw new BadRequestException();
    }
    const success = result.ResultCode === 0;
    const receipt = result.CallbackMetadata?.Item?.find(
      (item: { Name: string }) => item.Name === 'MpesaReceiptNumber',
    )?.Value;
    const payment = await this.payments.findOneAndUpdate(
      { checkoutRequestId: result.CheckoutRequestID, status: 'pending' },
      { status: success ? 'success' : 'failed', receipt },
      { returnDocument: 'after' },
    );
    if (payment && success) {
      const loan = await this.loans.findByIdAndUpdate(
        payment.loanId,
        { $inc: { balance: -payment.amount } },
        { returnDocument: 'after' },
      );
      if (loan && loan.balance <= 0) {
        loan.balance = 0;
        loan.status = 'repaid';
        await loan.save();
      }
    }
    return { ResultCode: 0, ResultDesc: 'Accepted' };
  }
}
