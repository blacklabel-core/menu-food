import { IsOptional, IsString, IsBoolean } from 'class-validator';

export class UpdateEstablishmentDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  slug?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  phone?: string;

  @IsString()
  @IsOptional()
  address?: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @IsBoolean()
  @IsOptional()
  acceptingOrders?: boolean;

  @IsString()
  @IsOptional()
  openingHours?: string;
}

