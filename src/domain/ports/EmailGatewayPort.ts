import type { ContactMessage } from '../entities/ContactMessage';

export interface EmailGatewayPort {
  sendContactInquiry(inquiry: ContactMessage): Promise<void>;
}
