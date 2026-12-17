import nodemailer from 'nodemailer';
import type { ContactMessage } from '@domain/entities/ContactMessage';
import type { EmailGatewayPort } from '@domain/ports/EmailGatewayPort';
import { getAppEnv } from '../config/AppEnvConfig';
import { renderContactInquiryEmailHtml } from './templates/ContactInquiryEmailTemplate';

function sanitizeHtml(str: string): string {
  return str.replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').trim();
}

function normalizeEnvSecret(value: string | undefined): string {
  if (!value) return '';
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

export class NodemailerEmailGateway implements EmailGatewayPort {
  async sendContactInquiry(inquiry: ContactMessage): Promise<void> {
    const env = getAppEnv();
    const emailUser = normalizeEnvSecret(env.emailUser);
    const emailPass = normalizeEnvSecret(env.emailPass);

    if (!emailUser || !emailPass) {
      throw new Error(
        'SMTP configuration missing: EMAIL_USER or EMAIL_PASS is not set in environment variables.'
      );
    }

    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: {
        user: emailUser,
        pass: emailPass,
      },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 15_000,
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
