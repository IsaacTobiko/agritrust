import { IsIn } from 'class-validator';

export class UpdateRoleDto {
  @IsIn(['customer', 'officer', 'admin'])
  role: string;
}
