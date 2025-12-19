import { IsNotEmpty, IsString, Length } from 'class-validator';
import { IBrand } from 'src/common';

export class CreateBrandDto implements Partial<IBrand> {
  @IsString()
  @Length(2, 30, { message: 'name should be between 2 and 50 chars' })
  @IsNotEmpty()
  name: string;

  @IsString()
  @Length(2, 50, { message: 'slogan should be between 2 and 50 chars' })
  @IsNotEmpty()
  slogan: string;
}
