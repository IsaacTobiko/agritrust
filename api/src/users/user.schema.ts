import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, unique: true, lowercase: true })
  email: string;

  @Prop({ required: true })
  passwordHash: string;

  @Prop({ enum: ['customer', 'officer', 'admin'], default: 'customer' })
  role: string;
}

export const UserSchema = SchemaFactory.createForClass(User);
