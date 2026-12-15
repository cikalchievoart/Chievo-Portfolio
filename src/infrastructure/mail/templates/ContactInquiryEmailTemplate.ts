export interface ContactInquiryTemplateInput {
  safeName: string;
  safeEmail: string;
  safeSubject: string;
  rawSubject: string;
  safeMessage: string;
  sentAtWib?: string;
}

export function renderContactInquiryEmailHtml(input: ContactInquiryTemplateInput): string {
  const sentAt =
    input.sentAtWib || new Date().toLocaleString('en-US', { timeZone: 'Asia/Jakarta' });

  return `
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
                        <div style="font-family: 'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 11px; color: #A3320F; font-weight: 600; margin-bottom: 6px;">
                          Portfolio Inquiry
                        </div>
                        <h1 style="margin: 0; font-size: 20px; font-weight: 700; line-height: 1.3; color: #141619;">
                          ${input.safeSubject}
                        </h1>
                      </td>
                      <td align="right" valign="top" style="padding-left: 12px;">
                        <span style="display: inline-block; background-color: #E6F4ED; border: 1px solid #B7DFCA; border-radius: 4px; padding: 4px 10px; font-size: 11px; font-family: 'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #0F6E47; font-weight: 600; white-space: nowrap;">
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
                        <div style="font-size: 11px; font-family: 'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #525A65; margin-bottom: 2px;">
                          Sender
                        </div>
                        <div style="font-size: 14px; font-weight: 600; color: #141619;">
                          ${input.safeName}
                        </div>
                      </td>
                      <td width="50%" valign="top" style="padding-bottom: 12px;">
                        <div style="font-size: 11px; font-family: 'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #525A65; margin-bottom: 2px;">
                          Email
                        </div>
                        <div style="font-size: 13px; font-family: 'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                          <a href="mailto:${input.safeEmail}" style="color: #A3320F; text-decoration: underline;">${input.safeEmail}</a>
                        </div>
                      </td>
                    </tr>
                    <tr>
                      <td width="50%" valign="top" style="padding-right: 12px;">
                        <div style="font-size: 11px; font-family: 'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #525A65; margin-bottom: 2px;">
                          Sent (WIB)
                        </div>
                        <div style="font-size: 12px; font-family: 'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #373D45;">
                          ${sentAt} WIB
                        </div>
                      </td>
                      <td width="50%" valign="top">
                        <div style="font-size: 11px; font-family: 'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #525A65; margin-bottom: 2px;">
                          Verification
                        </div>
                        <div style="font-size: 12px; font-family: 'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #0F6E47; font-weight: 600;">
                          CAPTCHA Passed
                        </div>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>

              <tr>
                <td style="padding: 24px 28px;">
                  <div style="font-size: 11px; font-family: 'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #525A65; margin-bottom: 10px;">
                    Message
                  </div>
                  <div style="background-color: #F6F4EF; border-left: 3px solid #B83B14; border-radius: 0 6px 6px 0; padding: 16px 18px; font-size: 14px; line-height: 1.65; color: #141619; white-space: pre-wrap;">
${input.safeMessage}
                  </div>

                  <div style="margin-top: 24px;">
                    <a href="mailto:${input.safeEmail}?subject=Re: ${encodeURIComponent(input.rawSubject)}" style="display: inline-block; background-color: #B83B14; color: #FFFFFF; text-decoration: none; font-size: 13px; font-weight: 600; padding: 12px 22px; border-radius: 6px;">
                      Reply via Email
                    </a>
                  </div>
                </td>
              </tr>

              <tr>
                <td style="padding: 16px 28px; background-color: #F6F4EF; border-top: 1px solid #E5E1D8;">
                  <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                    <tr>
                      <td style="font-size: 11px; font-family: 'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #525A65;">
                        Cikal Chievo Arment
                      </td>
                      <td align="right" style="font-size: 11px; font-family: 'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #525A65;">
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
  `;
}
