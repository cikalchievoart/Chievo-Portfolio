import { afterEach, describe, expect, it, vi } from 'vitest';
import nodemailer from 'nodemailer';
import { NodemailerEmailGateway } from '@infrastructure/mail/NodemailerEmailGateway';

describe('NodemailerEmailGateway', () => {
  const originalUser = process.env.EMAIL_USER;
  const originalPass = process.env.EMAIL_PASS;

  afterEach(() => {
    vi.restoreAllMocks();
    if (originalUser === undefined) delete process.env.EMAIL_USER;
    else process.env.EMAIL_USER = originalUser;
    if (originalPass === undefined) delete process.env.EMAIL_PASS;
    else process.env.EMAIL_PASS = originalPass;
  });

  it('throws descriptive error when SMTP credentials are missing', async () => {
    delete process.env.EMAIL_USER;
    delete process.env.EMAIL_PASS;

    const gateway = new NodemailerEmailGateway();
    await expect(
      gateway.sendContactInquiry({
        name: 'Alex',
        email: 'alex@example.com',
        subject: 'Hello',
        message: 'Test message',
      })
    ).rejects.toThrow('SMTP configuration missing');
  });

  it('strips surrounding quotes and configures Gmail TLS port 465 with timeouts', async () => {
    process.env.EMAIL_USER = ' "sender@example.com" ';
    process.env.EMAIL_PASS = "'abcd efgh ijkl mnop'";

    const sendMailMock = vi.fn(async () => ({ messageId: 'msg-1' }));
    const createTransportSpy = vi
      .spyOn(nodemailer, 'createTransport')
      .mockReturnValue({ sendMail: sendMailMock } as never);

    const gateway = new NodemailerEmailGateway();
    await gateway.sendContactInquiry({
      name: 'Alex',
      email: 'alex@example.com',
      subject: 'Hello',
      message: 'Test message',
    });

    expect(createTransportSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        host: 'smtp.gmail.com',
        port: 465,
        secure: true,
        auth: {
          user: 'sender@example.com',
          pass: 'abcd efgh ijkl mnop',
        },
        connectionTimeout: 10_000,
        greetingTimeout: 10_000,
        socketTimeout: 15_000,
      })
    );
    expect(sendMailMock).toHaveBeenCalledTimes(1);
  });
});
