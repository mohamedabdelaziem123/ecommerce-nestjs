import { Field, InputType } from "@nestjs/graphql";
import { Type } from "class-transformer";
import { IsInt, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString } from "class-validator";

export class GetAllDto {
  @Type(() => Number)
  @IsInt()
  @IsNumber()
  @IsPositive()
  @IsOptional()
  page: number;

  @Type(() => Number)
  @IsInt()
  @IsNumber()
  @IsPositive()
  @IsOptional()
  size: number;

  @IsString()
  @IsNotEmpty()
  @IsOptional()
  search: string;
}

@InputType()
export class GetAllGqlDto {
  @Field(()=>Number,{nullable:true})
  @IsInt()
  @IsNumber()
  @IsPositive()
  @IsOptional()
  page?: number;

  @Field(()=>Number,{nullable:true})
  @IsInt()
  @IsNumber()
  @IsPositive()
  @IsOptional()
  size?: number;

  @Field(()=>String,{nullable:true})
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  search?: string;
}