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
      from: `"Portfolio Contact System" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_USER,
      replyTo: safeEmail,
      subject: `[Portfolio] ${safeSubject} - ${safeName}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="margin: 0; padding: 24px; background-color: #111315; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #F3F2EE;">
          <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
            <tr>
              <td align="center">
                <table role="presentation" style="max-width: 600px; width: 100%; background-color: #181B1F; border: 1px solid #2C313A; border-radius: 8px; overflow: hidden;" cellspacing="0" cellpadding="0">
                  
                  <!-- Header -->
                  <tr>
                    <td style="padding: 24px 28px; background-color: #181B1F; border-bottom: 1px solid #2C313A;">
                      <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                        <tr>
                          <td>
                            <div style="font-family: 'Courier New', Courier, monospace; font-size: 11px; color: #F4784E; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 4px;">
                              Portfolio Inquiry
                            </div>
                            <h1 style="margin: 0; font-size: 20px; font-weight: 700; color: #F3F2EE;">
                              ${safeSubject}
                            </h1>
                          </td>
                          <td align="right" valign="top">
                            <span style="display: inline-block; background-color: #162B22; border: 1px solid #1E5A3E; border-radius: 4px; padding: 4px 10px; font-size: 10px; font-family: 'Courier New', Courier, monospace; color: #34D399; white-space: nowrap;">
                              CAPTCHA VERIFIED
                            </span>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>

                  <!-- Metadata Grid -->
                  <tr>
                    <td style="padding: 20px 28px; background-color: #14171A; border-bottom: 1px solid #2C313A;">
                      <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                        <tr>
                          <td width="50%" style="padding-bottom: 10px;">
                            <div style="font-size: 11px; font-family: 'Courier New', Courier, monospace; color: #9AA2AC;">SENDER</div>
                            <div style="font-size: 14px; font-weight: 600; color: #F3F2EE; margin-top: 2px;">${safeName}</div>
                          </td>
                          <td width="50%" style="padding-bottom: 10px;">
                            <div style="font-size: 11px; font-family: 'Courier New', Courier, monospace; color: #9AA2AC;">EMAIL</div>
                            <div style="font-size: 14px; font-family: 'Courier New', Courier, monospace; color: #F4784E; margin-top: 2px;">
                              <a href="mailto:${safeEmail}" style="color: #F4784E; text-decoration: none;">${safeEmail}</a>
                            </div>
                          </td>
                        </tr>
                        <tr>
                          <td width="50%">
                            <div style="font-size: 11px; font-family: 'Courier New', Courier, monospace; color: #9AA2AC;">DATE &amp; TIME</div>
                            <div style="font-size: 12px; font-family: 'Courier New', Courier, monospace; color: #C7CCD1; margin-top: 2px;">
                              ${new Date().toLocaleString("en-US", { timeZone: "Asia/Jakarta" })} WIB
                            </div>
                          </td>
                          <td width="50%">
                            <div style="font-size: 11px; font-family: 'Courier New', Courier, monospace; color: #9AA2AC;">VERIFICATION</div>
                            <div style="font-size: 12px; font-family: 'Courier New', Courier, monospace; color: #34D399; margin-top: 2px;">
                              CAPTCHA Passed
                            </div>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>

                  <!-- Message Body -->
                  <tr>
                    <td style="padding: 28px;">
                      <div style="font-size: 11px; font-family: 'Courier New', Courier, monospace; color: #9AA2AC; margin-bottom: 8px;">
                        MESSAGE:
                      </div>
                      <div style="background-color: #111315; border-left: 3px solid #E85D2F; border-radius: 0 6px 6px 0; padding: 16px 20px; font-size: 14px; line-height: 1.6; color: #F3F2EE; white-space: pre-wrap; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
${safeMessage}
                      </div>

                      <!-- Quick Action Button -->
                      <div style="margin-top: 24px; text-align: center;">
                        <a href="mailto:${safeEmail}?subject=Re: ${encodeURIComponent(subject)}" style="display: inline-block; background-color: #E85D2F; color: #111315; text-decoration: none; font-size: 13px; font-weight: 700; padding: 12px 24px; border-radius: 6px;">
                          Reply via Email
                        </a>
                      </div>
                    </td>
                  </tr>

                  <!-- Footer -->
                  <tr>
                    <td style="padding: 16px 28px; background-color: #14171A; border-top: 1px solid #2C313A; text-align: center;">
                      <p style="margin: 0; font-size: 11px; font-family: 'Courier New', Courier, monospace; color: #9AA2AC;">
                        Cikal Chievo Arment Portfolio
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

    return Response.json({ success: true, message: "Message sent." });
  } catch (error) {
    console.error("API error:", error);
    return Response.json(
      { success: false, error: "Could not send your message right now. Please try again or email cikalchievo01@gmail.com directly." },
      { status: 500 }
    );
  }
}
