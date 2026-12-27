import { IsInt, IsNumber, Max, Min } from 'class-validator';

export class CreateLoanDto {
  @IsInt()
  @Min(12)
  months: number;

  @IsNumber()
  @Min(300000)
  @Max(1500000)
  turnover: number;

  @IsNumber()
  @Min(10000)
  @Max(1000000)
  amount: number;
}
