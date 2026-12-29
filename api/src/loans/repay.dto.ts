import { IsInt, Min } from 'class-validator';

export class RepayDto {
  @IsInt()
  @Min(1)
  amount: number;
}
