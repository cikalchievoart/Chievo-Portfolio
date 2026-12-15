import nodemailer from "nodemailer";
import { verifyCaptchaChallenge } from "@/lib/captcha";

interface RateLimitRecord {
  count: number;
  firstRequest: number;
}

// In-memory rate limit store (reset on server restart)
const rateLimitMap = new Map<string, RateLimitRecord>();

const RATE_LIMIT_WINDOW = 10 * 60 * 1000; // 10 minutes
const RATE_LIMIT_MAX = 5;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const record = rateLimitMap.get(ip);

  if (!record) {
    rateLimitMap.set(ip, { count: 1, firstRequest: now });
    return false;
  }

  if (now - record.firstRequest > RATE_LIMIT_WINDOW) {
    rateLimitMap.set(ip, { count: 1, firstRequest: now });
    return false;
  }

  if (record.count >= RATE_LIMIT_MAX) return true;
  record.count++;
  return false;
}

function isValidEmail(email: string): boolean {
  return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email);
}

function sanitize(str: string): string {
  return str.replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").trim();
}

function createTransporter() {
  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
}

/**
 * @swagger
 * /api/contact:
 *   post:
 *     summary: Verify CAPTCHA and submit contact inquiry
 *     tags:
 *       - Contact & CAPTCHA
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - subject
 *               - message
 *               - captchaToken
 *               - captchaAnswer
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Dr. Alexander Wright"
 *               email:
 *                 type: string
 *                 example: "alexander@technologies.com"
 *               subject:
 *                 type: string
 *                 example: "Simulasi VR & Proyek Hardware"
 *               message:
 *                 type: string
 *                 example: "Halo Chievo, kami tertarik mengajak kolaborasi pembuatan simulator VR interaktif..."
 *               captchaToken:
 *                 type: string
 *                 description: Signed challenge token obtained from GET /api/captcha
 *               captchaAnswer:
 *                 type: string
 *                 description: 5-character CAPTCHA answer entered by the user
 *                 example: "A7K3M"
 *     responses:
 *       200:
 *         description: Message verified and sent successfully
 *       400:
 *         description: Validation error or invalid/expired CAPTCHA
 *       429:
 *         description: Rate limit exceeded
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();

    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "unknown";

    if (isRateLimited(ip)) {
      return Response.json(
        { success: false, error: "You have sent several messages in a row. Please wait 10 minutes before trying again." },
        { status: 429 }
      );
    }

    const { name, email, subject, message, website, captchaToken, captchaAnswer } = body;

    // Honeypot trap
    if (website) {
      return Response.json({ success: true, message: "Message sent." });
    }

    if (!name || !email || !subject || !message) {
      return Response.json({ success: false, error: "Please fill in your name, email, subject, and message." }, { status: 400 });
    }
    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof subject !== "string" ||
      typeof message !== "string"
    ) {
      return Response.json({ success: false, error: "Please check your form entries and try again." }, { status: 400 });
    }
    if (!isValidEmail(email)) {
      return Response.json(
        { success: false, error: "Please enter a valid email address (for example, name@example.com)." },
        { status: 400 }
      );
    }
    if (name.length > 100 || subject.length > 200 || message.length > 5000) {
      return Response.json({ success: false, error: "Your message or subject is too long. Please shorten it and try again." }, { status: 400 });
    }

    // Verify built-in stateless CAPTCHA
    const captchaCheck = verifyCaptchaChallenge(captchaToken, captchaAnswer);
    if (!captchaCheck.valid) {
      return Response.json(
        { success: false, error: captchaCheck.error || "That code did not match the image. Try the new code shown." },
        { status: 400 }
      );
    }

    const safeName = sanitize(name);
    const safeEmail = sanitize(email);
    const safeSubject = sanitize(subject);
    const safeMessage = sanitize(message);

    const transporter = createTransporter();
    await transporter.sendMail({
      from: `"Cikal Chievo Arment Portfolio" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_USER,
      replyTo: safeEmail,
      subject: `[Portfolio] ${safeSubject} - ${safeName}`,
      html: `
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="margin: 0; padding: 28px 16px; background-color: #F6F4EF; font-family: 'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #141619;">
          <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
            <tr>
              <td align="center">
                <table role="presentation" style="max-width: 600px; width: 100%; background-color: #FFFFFF; border: 1px solid #D9D6CE; border-radius: 8px; overflow: hidden;" cellspacing="0" cellpadding="0">

                  <tr>
                    <td style="padding: 24px 28px; background-color: #FFFFFF; border-bottom: 1px solid #E5E1D8;">
                      <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                        <tr>
                          <td valign="top">
                            <div style="font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 11px; color: #A3320F; font-weight: 600; margin-bottom: 6px;">
                              Portfolio Inquiry
                            </div>
                            <h1 style="margin: 0; font-size: 20px; font-weight: 700; line-height: 1.3; color: #141619;">
                              ${safeSubject}
                            </h1>
                          </td>
                          <td align="right" valign="top" style="padding-left: 12px;">
                            <span style="display: inline-block; background-color: #E6F4ED; border: 1px solid #B7DFCA; border-radius: 4px; padding: 4px 10px; font-size: 11px; font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; color: #0F6E47; font-weight: 600; white-space: nowrap;">
                              Verified
                            </span>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>

                  <tr>
                    <td style="padding: 18px 28px; background-color: #ECE8DF; border-bottom: 1px solid #E0DCD2;">
                      <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                        <tr>
                          <td width="50%" valign="top" style="padding-bottom: 12px; padding-right: 12px;">
                            <div style="font-size: 11px; font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; color: #525A65; margin-bottom: 2px;">
                              Sender
                            </div>
                            <div style="font-size: 14px; font-weight: 600; color: #141619;">
                              ${safeName}
                            </div>
                          </td>
                          <td width="50%" valign="top" style="padding-bottom: 12px;">
                            <div style="font-size: 11px; font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; color: #525A65; margin-bottom: 2px;">
                              Email
                            </div>
                            <div style="font-size: 13px; font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;">
                              <a href="mailto:${safeEmail}" style="color: #A3320F; text-decoration: underline;">${safeEmail}</a>
                            </div>
                          </td>
                        </tr>
                        <tr>
                          <td width="50%" valign="top" style="padding-right: 12px;">
                            <div style="font-size: 11px; font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; color: #525A65; margin-bottom: 2px;">
                              Sent (WIB)
                            </div>
                            <div style="font-size: 12px; font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; color: #373D45;">
                              ${new Date().toLocaleString("en-US", { timeZone: "Asia/Jakarta" })} WIB
                            </div>
                          </td>
                          <td width="50%" valign="top">
                            <div style="font-size: 11px; font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; color: #525A65; margin-bottom: 2px;">
                              Verification
                            </div>
                            <div style="font-size: 12px; font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; color: #0F6E47; font-weight: 600;">
                              CAPTCHA Passed
                            </div>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>

                  <tr>
                    <td style="padding: 24px 28px;">
                      <div style="font-size: 11px; font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; color: #525A65; margin-bottom: 10px;">
                        Message
                      </div>
                      <div style="background-color: #F6F4EF; border-left: 3px solid #B83B14; border-radius: 0 6px 6px 0; padding: 16px 18px; font-size: 14px; line-height: 1.65; color: #141619; white-space: pre-wrap;">
${safeMessage}
                      </div>

                      <div style="margin-top: 24px;">
                        <a href="mailto:${safeEmail}?subject=Re: ${encodeURIComponent(subject)}" style="display: inline-block; background-color: #B83B14; color: #FFFFFF; text-decoration: none; font-size: 13px; font-weight: 600; padding: 12px 22px; border-radius: 6px;">
                          Reply via Email
                        </a>
                      </div>
                    </td>
                  </tr>

                  <tr>
                    <td style="padding: 16px 28px; background-color: #F6F4EF; border-top: 1px solid #E5E1D8;">
                      <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                        <tr>
                          <td style="font-size: 11px; font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; color: #525A65;">
                            Cikal Chievo Arment
                          </td>
                          <td align="right" style="font-size: 11px; font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; color: #525A65;">
                            chievo-portfolio.vercel.app
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>

                </table>
              </td>
            </tr>
          </table>
        </body>
        </html>
      `,
    });

    return Response.json({ success: true, message: "Message sent." });
  } catch (error) {
    console.error("API error:", error);
    return Response.json(
      { success: false, error: "Could not send your message right now. Please try again or email cikalchievo01@gmail.com directly." },
      { status: 500 }
    );
  }
}
