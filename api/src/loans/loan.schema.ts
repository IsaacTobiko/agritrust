import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ timestamps: true })
export class Loan {
  @Prop({ required: true })
  customerId: string;

  @Prop({ required: true })
  months: number;

  @Prop({ required: true })
  turnover: number;

  @Prop({ required: true })
  amount: number;

  @Prop({ default: 0 })
  balance: number;

  @Prop()
  score?: number;

  @Prop({
    enum: ['pending', 'approved', 'rejected', 'disbursed', 'repaid'],
    default: 'pending',
  })
  status: string;

  @Prop()
  decidedBy: string;
}

export const LoanSchema = SchemaFactory.createForClass(Loan);
