import { DomainError } from './DomainError';

export class ConflictError extends DomainError {
  constructor(message = 'Resource conflict') {
    super(message, 'CONFLICT', 409);
  }
}
