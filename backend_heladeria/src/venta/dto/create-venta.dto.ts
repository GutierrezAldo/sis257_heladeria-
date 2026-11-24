import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsInt,
  IsNumber,
  IsOptional,
  IsPositive,
  Min,
  ValidateNested,
} from 'class-validator';

export class CreateVentaItemDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  @IsPositive()
  readonly idProducto: number;

  @ApiProperty({ example: 2 })
  @IsInt()
  @IsPositive()
  readonly cantidad: number;
}

export class CreateVentaDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  @IsPositive()
  readonly idCliente: number;

  @ApiProperty({ example: 1 })
  @IsInt()
  @IsPositive()
  readonly idUsuario: number;

  @ApiProperty({ example: 0, required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  readonly descuento?: number;

  @ApiProperty({ type: [CreateVentaItemDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateVentaItemDto)
  readonly detalles: CreateVentaItemDto[];
}
