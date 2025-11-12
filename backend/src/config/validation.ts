import { plainToClass, Transform } from 'class-transformer';
import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsString,
  validateSync,
} from 'class-validator';

enum Environment {
  Development = 'development',
  Production = 'production',
  Test = 'test',
}

class EnvironmentVariables {
  @IsEnum(Environment)
  NODE_ENV!: Environment;

  @IsNumber()
  @Transform(({ value }) => parseInt(value, 10))
  PORT!: number;

  @IsString()
  @IsNotEmpty()
  @Transform(({ value }) => value?.trim())
  DATABASE_URL!: string;

  @IsString()
  @IsNotEmpty()
  @Transform(({ value }) => value?.trim())
  CORS_ORIGIN!: string;

  @IsString()
  @IsNotEmpty()
  @Transform(({ value }) => value?.trim())
  JWT_SECRET!: string;

  @IsString()
  @IsNotEmpty()
  @Transform(({ value }) => value?.trim())
  JWT_EXPIRES_IN!: string;

  @IsString()
  @IsNotEmpty()
  @Transform(({ value }) => value?.trim())
  APP_NAME!: string;

  @IsString()
  @IsNotEmpty()
  @Transform(({ value }) => value?.trim())
  APP_VERSION!: string;
}

export function validate(config: Record<string, unknown>) {
  const validatedConfig = plainToClass(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });
  const errors = validateSync(validatedConfig, {
    skipMissingProperties: false,
  });

  if (errors.length > 0) {
    throw new Error(errors.toString());
  }
  return validatedConfig;
}
