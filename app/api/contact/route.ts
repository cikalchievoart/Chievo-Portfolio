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
        { success: false, error: "Too many requests. Please try again in 10 minutes." },
        { status: 429 }
      );
    }

    const { name, email, subject, message, website, captchaToken, captchaAnswer } = body;

    // Honeypot trap
    if (website) {
      return Response.json({ success: true, message: "Message sent successfully!" });
    }

    if (!name || !email || !subject || !message) {
      return Response.json({ success: false, error: "All fields are required." }, { status: 400 });
    }
    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof subject !== "string" ||
      typeof message !== "string"
    ) {
      return Response.json({ success: false, error: "Invalid input format." }, { status: 400 });
    }
    if (!isValidEmail(email)) {
      return Response.json(
        { success: false, error: "Please enter a valid email address." },
        { status: 400 }
      );
    }
    if (name.length > 100 || subject.length > 200 || message.length > 5000) {
      return Response.json({ success: false, error: "Input too long." }, { status: 400 });
    }

    // Verify built-in stateless CAPTCHA
    const captchaCheck = verifyCaptchaChallenge(captchaToken, captchaAnswer);
    if (!captchaCheck.valid) {
      return Response.json(
        { success: false, error: captchaCheck.error || "Invalid CAPTCHA code." },
        { status: 400 }
      );
    }

    const safeName = sanitize(name);
    const safeEmail = sanitize(email);
    const safeSubject = sanitize(subject);
    const safeMessage = sanitize(message);

    const transporter = createTransporter();
    await transporter.sendMail({
      from: `"Portfolio Contact System" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_USER,
      replyTo: safeEmail,
      subject: `[Portfolio] ${safeSubject} — ${safeName}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="margin: 0; padding: 24px; background-color: #07090e; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #e2e8f0;">
          <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
            <tr>
              <td align="center">
                <table role="presentation" style="max-width: 600px; width: 100%; background-color: #0c1017; border: 1px solid rgba(0, 240, 255, 0.25); border-radius: 16px; overflow: hidden; box-shadow: 0 20px 40px rgba(0,0,0,0.8);" cellspacing="0" cellpadding="0">
                  
                  <!-- Header -->
                  <tr>
                    <td style="padding: 24px 28px; background: linear-gradient(180deg, rgba(0, 240, 255, 0.08) 0%, rgba(99, 102, 241, 0.04) 100%); border-bottom: 1px solid rgba(255, 255, 255, 0.08);">
                      <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                        <tr>
                          <td>
                            <div style="font-family: 'Courier New', Courier, monospace; font-size: 11px; color: #00f0ff; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 4px;">
                              INCOMING PORTFOLIO DISPATCH
                            </div>
                            <h1 style="margin: 0; font-size: 20px; font-weight: 700; color: #ffffff;">
                              ${safeSubject}
                            </h1>
                          </td>
                          <td align="right" valign="top">
                            <span style="display: inline-block; background: rgba(16, 185, 129, 0.15); border: 1px solid rgba(16, 185, 129, 0.4); border-radius: 20px; padding: 4px 10px; font-size: 10px; font-family: 'Courier New', Courier, monospace; color: #10b981; white-space: nowrap;">
                              ● CAPTCHA VERIFIED
                            </span>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>

                  <!-- Metadata Grid -->
                  <tr>
                    <td style="padding: 20px 28px; background-color: #07090e; border-bottom: 1px solid rgba(255, 255, 255, 0.05);">
                      <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                        <tr>
                          <td width="50%" style="padding-bottom: 10px;">
                            <div style="font-size: 11px; font-family: 'Courier New', Courier, monospace; color: #64748b;">SENDER</div>
                            <div style="font-size: 14px; font-weight: 600; color: #f8fafc; margin-top: 2px;">${safeName}</div>
                          </td>
                          <td width="50%" style="padding-bottom: 10px;">
                            <div style="font-size: 11px; font-family: 'Courier New', Courier, monospace; color: #64748b;">EMAIL</div>
                            <div style="font-size: 14px; font-family: 'Courier New', Courier, monospace; color: #00f0ff; margin-top: 2px;">
                              <a href="mailto:${safeEmail}" style="color: #00f0ff; text-decoration: none;">${safeEmail}</a>
                            </div>
                          </td>
                        </tr>
                        <tr>
                          <td width="50%">
                            <div style="font-size: 11px; font-family: 'Courier New', Courier, monospace; color: #64748b;">DATE & TIME</div>
                            <div style="font-size: 12px; font-family: 'Courier New', Courier, monospace; color: #cbd5e1; margin-top: 2px;">
                              ${new Date().toLocaleString("en-US", { timeZone: "Asia/Jakarta" })} WIB
                            </div>
                          </td>
                          <td width="50%">
                            <div style="font-size: 11px; font-family: 'Courier New', Courier, monospace; color: #64748b;">VERIFICATION</div>
                            <div style="font-size: 12px; font-family: 'Courier New', Courier, monospace; color: #10b981; margin-top: 2px;">
                              Security CAPTCHA Passed
                            </div>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>

                  <!-- Message Body -->
                  <tr>
                    <td style="padding: 28px;">
                      <div style="font-size: 11px; font-family: 'Courier New', Courier, monospace; color: #64748b; margin-bottom: 8px;">
                        MESSAGE BODY:
                      </div>
                      <div style="background-color: #07090e; border-left: 3px solid #00f0ff; border-radius: 0 8px 8px 0; padding: 16px 20px; font-size: 14px; line-height: 1.6; color: #e2e8f0; white-space: pre-wrap; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
${safeMessage}
                      </div>

                      <!-- Quick Action Button -->
                      <div style="margin-top: 24px; text-align: center;">
                        <a href="mailto:${safeEmail}?subject=Re: ${encodeURIComponent(subject)}" style="display: inline-block; background: linear-gradient(135deg, #00f0ff 0%, #6366f1 100%); color: #07090e; text-decoration: none; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; padding: 12px 28px; border-radius: 9999px; box-shadow: 0 4px 15px rgba(0, 240, 255, 0.3);">
                          Direct Reply via Email →
                        </a>
                      </div>
                    </td>
                  </tr>

                  <!-- Footer -->
                  <tr>
                    <td style="padding: 16px 28px; background-color: #07090e; border-top: 1px solid rgba(255, 255, 255, 0.05); text-align: center;">
                      <p style="margin: 0; font-size: 11px; font-family: 'Courier New', Courier, monospace; color: #475569;">
                        Cikal Chievo Arment Portfolio Automated Dispatch Server
                      </p>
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

    return Response.json({ success: true, message: "Message sent successfully!" });
  } catch (error) {
    console.error("API error:", error);
    return Response.json(
      { success: false, error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
