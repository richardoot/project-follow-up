import { InternalServerErrorException } from '@nestjs/common';

export class DatabaseException extends InternalServerErrorException {
  constructor(operation: string, error?: string) {
    super(
      `Database operation '${operation}' failed${error ? `: ${error}` : ''}`,
    );
  }
}
