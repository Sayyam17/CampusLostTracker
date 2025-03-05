
import nodemailer from 'nodemailer';

// Set up transporter (for development, you can use services like Ethereal or Mailtrap)
// For production, you'd use an actual SMTP service
let transporter: nodemailer.Transporter;

export async function setupEmailService() {
  // For development, create a test account
  if (process.env.NODE_ENV === 'development') {
    const testAccount = await nodemailer.createTestAccount();
    
    transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass
      }
    });
  } else {
    // For production, use actual SMTP service
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
  }
}

export async function sendEmail(to: string, subject: string, text: string, html?: string) {
  try {
    const info = await transporter.sendMail({
      from: `"CampusReunite" <${process.env.EMAIL_FROM || 'noreply@campusreunite.com'}>`,
      to,
      subject,
      text,
      html: html || text
    });
    
    console.log('Message sent: %s', info.messageId);
    
    // Preview only available when sending through Ethereal
    if (process.env.NODE_ENV === 'development') {
      console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
    }
    
    return info;
  } catch (error) {
    console.error('Error sending email:', error);
    throw error;
  }
}

export function sendItemMatchNotification(user: any, matchedItem: any) {
  const subject = 'Potential Match Found for Your Item';
  const text = `
    Hello ${user.username},
    
    Good news! We've found a potential match for your ${matchedItem.type === 'lost' ? 'lost' : 'found'} item.
    
    Item details:
    - Title: ${matchedItem.title}
    - Description: ${matchedItem.description}
    - Location: ${matchedItem.location}
    
    Please log in to your account to see more details and contact the reporter.
    
    Best regards,
    The CampusReunite Team
  `;
  
  return sendEmail(user.email, subject, text);
}
