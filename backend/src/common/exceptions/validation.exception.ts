import { BadRequestException } from '@nestjs/common';

export class ValidationException extends BadRequestException {
  constructor(field: string, value: unknown, reason: string) {
    super(
      `Validation failed for field '${field}' with value '${value}': ${reason}`,
    );
  }
}
