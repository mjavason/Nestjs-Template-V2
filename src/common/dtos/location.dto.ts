import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsLatitude, IsLongitude, IsNumber, IsPositive } from 'class-validator';
import { z } from 'zod';

export const longitudeSchema = z.coerce
  .number({ message: 'Invalid longitude' })
  .min(-180, { message: 'Longitude must be greater than or equal to -180' })
  .max(180, { message: 'Longitude must be less than or equal to 180' });

export const latitudeSchema = z.coerce
  .number({ message: 'Invalid latitude' })
  .min(-90, { message: 'Latitude must be greater than or equal to -90' })
  .max(90, { message: 'Latitude must be less than or equal to 90' });

export const radiusSchema = z.coerce
  .number({ message: 'Invalid radius' })
  .positive({ message: 'Radius must be a positive number' });

export const locationSchema = z.object({
  longitude: longitudeSchema,
  latitude: latitudeSchema,
});

export class LocationSwaggerDto {
  @ApiProperty({
    example: 3.3792,
    description: 'Longitude in range -180 to 180',
  })
  @Type(() => Number)
  @IsLongitude({ message: 'Longitude must be between -180 and 180' })
  longitude: number;

  @ApiProperty({
    example: 6.5244,
    description: 'Latitude in range -90 to 90',
  })
  @Type(() => Number)
  @IsLatitude({ message: 'Latitude must be between -90 and 90' })
  latitude: number;
}

export class RadiusSwaggerDto {
  @ApiProperty({
    example: 5,
    description: 'Radius in kilometers (must be positive)',
  })
  @Type(() => Number)
  @IsNumber({}, { message: 'Invalid radius' })
  @IsPositive({ message: 'Radius must be a positive number' })
  radius: number;
}
