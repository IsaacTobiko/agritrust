import { IsInt, Matches, Min } from 'class-validator';

export class StkDto {
  @Matches(/^254[17]\d{8}$/)
  phone: string;

  @IsInt()
  @Min(1)
  amount: number;
}
