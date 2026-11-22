import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateCargoDto {
  @ApiProperty({ example: 'Cajero' })
  @IsNotEmpty({ message: 'El nombre del cargo es obligatorio' })
  @IsString({ message: 'El nombre debe ser de tipo cadena' })
  @MaxLength(50, { message: 'El nombre no puede tener más de 50 caracteres' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  readonly nombre: string;

  @ApiProperty({ example: 'Encargado de cobros y atención en caja', required: false })
  @IsOptional()
  @IsString({ message: 'La descripción debe ser de tipo cadena' })
  @MaxLength(150, { message: 'La descripción no puede tener más de 150 caracteres' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  readonly descripcion?: string;
}
