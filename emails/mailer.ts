import nodemailer from 'nodemailer';
import { Booking } from '../src/types';

// Robust email configuration from environment variables
const EMAIL_USER = process.env.EMAIL_USER || '';
const EMAIL_PASS = process.env.EMAIL_PASS || '';
const EMAIL_SERVICE = process.env.EMAIL_SERVICE || '';
const SMTP_HOST = process.env.SMTP_HOST || '';
const SMTP_PORT = process.env.SMTP_PORT || '';
const SMTP_SECURE = process.env.SMTP_SECURE || '';

/**
 * Sends a premium luxury booking email to the customer.
 * Uses real Nodemailer if credentials are set, otherwise logs and returns mock success.
 */
export async function sendBookingEmail(booking: Booking): Promise<{ 
  success: boolean; 
  simulated: boolean; 
  configured: boolean;
  error?: string; 
  info?: string; 
}> {
  const { customerName, customerEmail, tableNumber, seatsCount, bookingDate, bookingTime, foodOrdered, totalBill } = booking;

  // Render food items beautifully as an HTML table
  const foodRowsHTML = foodOrdered && foodOrdered.length > 0
    ? foodOrdered.map(it => `
        <tr style="border-bottom: 1px solid #33271d;">
          <td style="padding: 12px; color: #fdfaf7; font-size: 14px;"><strong>${it.name}</strong> <span style="color: #cfa873; font-size: 12px;">(x${it.quantity})</span></td>
          <td style="padding: 12px; color: #cfa873; font-size: 14px; text-align: right;">₹${(it.price * it.quantity).toFixed(2)}</td>
        </tr>
      `).join('')
    : `<tr><td colspan="2" style="padding: 12px; color: #a39081; font-style: italic; text-align: center;">No supplementary dining items ordered.</td></tr>`;

  // HTML Email Layout (Rich, high contrast warm luxurious restaurant branding)
  const emailHTML = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Your Royal Reservation at HOTEL VRINDAVAN</title>
    </head>
    <body style="margin: 0; padding: 0; background-color: #0b0806; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased;">
      <table border="0" cellpadding="0" cellspacing="0" width="100%" style="table-layout: fixed; background-color: #0b0806; padding: 40px 20px;">
        <tr>
          <td align="center">
            <!-- Email Box -->
            <table border="0" cellpadding="0" cellspacing="0" width="600" style="background-color: #140f0c; border: 1px solid #cfa873; border-radius: 12px; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.85);">
              
              <!-- Header Brand Banner -->
              <tr>
                <td align="center" style="background-color: #0d0a07; padding: 40px; border-bottom: 1px solid #cfa873;">
                  <h1 style="margin: 0; color: #dfa857; font-size: 28px; letter-spacing: 4px; text-transform: uppercase; font-weight: 300;">H O T E L  V R I N D A V A N</h1>
                  <p style="margin: 5px 0 0 0; color: #a39081; font-size: 11px; letter-spacing: 2px;">PREMIUM REVENUE & DINING SUITE</p>
                </td>
              </tr>
              
              <!-- Welcome Content -->
              <tr>
                <td style="padding: 40px 30px;">
                  <h2 style="color: #fdfaf7; font-size: 20px; font-weight: 400; margin-top: 0; border-left: 3px solid #dfa857; padding-left: 12px;">Reservation Confirmed</h2>
                  <p style="color: #d1c0b1; font-size: 15px; line-height: 1.6; margin-top: 15px;">
                    Dear <strong>${customerName}</strong>,
                  </p>
                  <p style="color: #d1c0b1; font-size: 15px; line-height: 1.6;">
                    We are absolutely delighted to confirm your dining table reservation at HOTEL VRINDAVAN. Below is your luxurious dining itinerary and preview details. We look forward to welcoming you to an unforgettable gourmet journey.
                  </p>
                  
                  <!-- Booking Card -->
                  <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: ##18130f; border-radius: 8px; margin: 30px 0; border: 1px solid #2d2015;">
                    <tr>
                      <td style="padding: 20px;">
                        <table border="0" cellpadding="0" cellspacing="0" width="100%">
                          <tr>
                            <td width="50%" style="padding-bottom: 15px;">
                              <span style="color: #a39081; font-size: 11px; text-transform: uppercase; letter-spacing: 1px;">Table Booked</span><br/>
                              <strong style="color: #dfa857; font-size: 18px;">Table #${tableNumber}</strong>
                            </td>
                            <td width="50%" style="padding-bottom: 15px;">
                              <span style="color: #a39081; font-size: 11px; text-transform: uppercase; letter-spacing: 1px;">Guests</span><br/>
                              <strong style="color: #fdfaf7; font-size: 18px;">${seatsCount} Persons</strong>
                            </td>
                          </tr>
                          <tr>
                            <td width="50%">
                              <span style="color: #a39081; font-size: 11px; text-transform: uppercase; letter-spacing: 1px;">Dining Date</span><br/>
                              <strong style="color: #fdfaf7; font-size: 15px;">${bookingDate}</strong>
                            </td>
                            <td width="50%">
                              <span style="color: #a39081; font-size: 11px; text-transform: uppercase; letter-spacing: 1px;">Arrival Time</span><br/>
                              <strong style="color: #fdfaf7; font-size: 15px;">${bookingTime}</strong>
                            </td>
                          </tr>
                        </table>
                      </td>
                    </tr>
                  </table>

                  <!-- Food Ordered Summary Block -->
                  <h3 style="color: #fdfaf7; font-size: 16px; font-weight: 400; margin: 30px 0 10px 0; border-bottom: 1px solid #2d2015; padding-bottom: 8px;">Selected Feast</h3>
                  <table border="0" cellpadding="0" cellspacing="0" width="100%" style="border-collapse: collapse;">
                    ${foodRowsHTML}
                    <tr>
                      <td style="padding: 15px 12px; color: #fdfaf7; font-size: 16px; font-weight: bold; border-top: 1px solid #cfa873;">Total Estimated Price</td>
                      <td style="padding: 15px 12px; color: #dfa857; font-size: 18px; font-weight: bold; text-align: right; border-top: 1px solid #cfa873;">₹${totalBill.toFixed(2)}</td>
                    </tr>
                  </table>
                </td>
              </tr>
              
              <!-- Footer Details -->
              <tr>
                <td align="center" style="background-color: #0d0a07; padding: 30px; text-align: center; border-top: 1px solid #2d2015;">
                  <p style="color: #a39081; font-size: 12px; margin: 0 0 10px 0;">If you need to make modifications or cancel, please dial +1 (800) VRINDAVAN.</p>
                  <p style="color: #dfa857; font-size: 12px; font-weight: bold; margin: 0;">HOTEL VRINDAVAN - Elite Street Broadways, NY 10001</p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  // Check if we have credentials to send actual mail
  const HAS_CREDENTIALS = EMAIL_USER && EMAIL_PASS;

  if (HAS_CREDENTIALS) {
    try {
      let transporterOpts: any = null;

      if (SMTP_HOST) {
        // Use custom SMTP server (highly reliable fallback, e.g., for custom domains/SendGrid)
        const portVal = parseInt(SMTP_PORT, 10) || 587;
        const secureVal = SMTP_SECURE === 'true' || portVal === 465;
        transporterOpts = {
          host: SMTP_HOST,
          port: portVal,
          secure: secureVal,
          auth: {
            user: EMAIL_USER,
            pass: EMAIL_PASS,
          },
          connectionTimeout: 10000,
          greetingTimeout: 10000,
        };
      } else {
        // Find or default the email service
        let serviceName = EMAIL_SERVICE;
        if (!serviceName && EMAIL_USER.endsWith('@gmail.com')) {
          serviceName = 'gmail';
        }

        if (!serviceName) {
          throw new Error('SMTP Host or Email Service is missing. Please provide EMAIL_SERVICE (e.g. "gmail") or custom SMTP_HOST.');
        }

        transporterOpts = {
          service: serviceName,
          auth: {
            user: EMAIL_USER,
            pass: EMAIL_PASS,
          },
          connectionTimeout: 10000,
          greetingTimeout: 10000,
        };
      }

      const transporter = nodemailer.createTransport(transporterOpts);

      const mailOptions = {
        from: `"HOTEL VRINDAVAN" <${EMAIL_USER}>`,
        to: customerEmail,
        subject: `👑 Reservation Confirmed: Table #${tableNumber} at HOTEL VRINDAVAN`,
        html: emailHTML,
      };

      const info = await transporter.sendMail(mailOptions);
      console.log('✅ Royal booking email sent to:', customerEmail, '; response messageId:', info.messageId);
      return { 
        success: true, 
        simulated: false, 
        configured: true, 
        info: info.messageId 
      };
    } catch (err: any) {
      console.error('❌ Failed to dispatch email via SMTP. Error summary:', err);
      return {
        success: false,
        simulated: false,
        configured: true,
        error: err.message || String(err),
        info: 'Email delivery failed over SMTP'
      };
    }
  }

  // Fallback simulator for AI Studio preview logs (not configured/emulated)
  console.log('\n======================================================');
  console.log('📧 SIMULATING RESERVATION EMAIL SEND (No real credentials configured)');
  console.log(`To: ${customerEmail}`);
  console.log(`Subject: Reservation Confirmed for Table #${tableNumber}`);
  console.log(`Body Brief:\n  - Customer: ${customerName}\n  - Seats: ${seatsCount}\n  - Time: ${bookingDate} @ ${bookingTime}`);
  console.log(`  - Food ordered: ${foodOrdered.length} items`);
  console.log(`  - Total Invoice: ₹${totalBill.toFixed(2)}`);
  console.log('======================================================\n');

  return { 
    success: true, 
    simulated: true, 
    configured: false,
    info: `Email successfully simulated & mapped for ${customerEmail}` 
  };
}
