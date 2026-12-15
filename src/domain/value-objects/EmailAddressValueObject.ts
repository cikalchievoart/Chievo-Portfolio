import { ValidationError } from '../errors/ValidationError';

const EMAIL_PATTERN = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export class EmailAddressValueObject {
  public readonly value: string;

  private constructor(value: string) {
    this.value = value;
  }

  public static create(raw: string): EmailAddressValueObject {
    const normalized = raw.trim();
    if (!EMAIL_PATTERN.test(normalized)) {
      throw new ValidationError(
        'Please enter a valid email address (for example, name@example.com).'
      );
    }
    return new EmailAddressValueObject(normalized);
  }

  public static isValid(raw: string): boolean {
    return EMAIL_PATTERN.test(raw.trim());
  }
}
