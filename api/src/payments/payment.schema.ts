import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ timestamps: true })
export class Payment {
  @Prop({ required: true, unique: true })
  checkoutRequestId: string;

  @Prop({ required: true })
  loanId: string;

  @Prop({ required: true })
  amount: number;

  @Prop({ enum: ['pending', 'success', 'failed'], default: 'pending' })
  status: string;

  @Prop()
  receipt?: string;
}

export const PaymentSchema = SchemaFactory.createForClass(Payment);
