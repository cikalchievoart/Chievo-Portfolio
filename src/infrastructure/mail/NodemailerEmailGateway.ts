import nodemailer from 'nodemailer';
import type { ContactMessage } from '@domain/entities/ContactMessage';
import type { EmailGatewayPort } from '@domain/ports/EmailGatewayPort';
import { getAppEnv } from '../config/AppEnvConfig';
import { renderContactInquiryEmailHtml } from './templates/ContactInquiryEmailTemplate';

function sanitizeHtml(str: string): string {
  return str.replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').trim();
}

export class NodemailerEmailGateway implements EmailGatewayPort {
  async sendContactInquiry(inquiry: ContactMessage): Promise<void> {
    const { emailUser, emailPass } = getAppEnv();
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: emailUser,
        pass: emailPass,
      },
    });

    const safeName = sanitizeHtml(inquiry.name);
    const safeEmail = sanitizeHtml(inquiry.email);
    const safeSubject = sanitizeHtml(inquiry.subject);
    const safeMessage = sanitizeHtml(inquiry.message);

    await transporter.sendMail({
      from: `"Cikal Chievo Arment Portfolio" <${emailUser}>`,
      to: emailUser,
      replyTo: safeEmail,
      subject: `[Portfolio] ${safeSubject} - ${safeName}`,
      html: renderContactInquiryEmailHtml({
        safeName,
        safeEmail,
        safeSubject,
        rawSubject: inquiry.subject,
        safeMessage,
      }),
    });
  }
}
