
import nodemailer from 'nodemailer';
import { log } from './vite';

// Email configuration
const emailConfig = {
  enabled: process.env.EMAIL_ENABLED === 'true',
  from: process.env.EMAIL_FROM || 'noreply@campusreunite.com',
  smtp: {
    host: process.env.SMTP_HOST || 'smtp.example.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER || '',
      pass: process.env.SMTP_PASS || ''
    }
  }
};

// Create transporter only if email is enabled
let transporter: nodemailer.Transporter | null = null;

if (emailConfig.enabled) {
  transporter = nodemailer.createTransport(emailConfig.smtp);
  
  // Verify connection configuration
  transporter.verify((error) => {
    if (error) {
      log(`Email service error: ${error.message}`, 'email');
    } else {
      log('Email service is ready to send messages', 'email');
    }
  });
}

// Email templates
const templates = {
  itemMatched: (data: { itemTitle: string, matchedItemTitle: string, userName: string, contactEmail?: string }) => ({
    subject: `Potential match found for your item: ${data.itemTitle}`,
    html: `
      <h1>Good news, ${data.userName}!</h1>
      <p>We found a potential match for your item: <strong>${data.itemTitle}</strong></p>
      <p>The matching item is: <strong>${data.matchedItemTitle}</strong></p>
      <p>Please log in to your CampusReunite account to see more details and contact the other party.</p>
      <p>Happy reuniting!</p>
      <p>- The CampusReunite Team</p>
    `
  }),
  newMessage: (data: { senderName: string, itemTitle: string, messagePreview: string, userName: string }) => ({
    subject: `New message about ${data.itemTitle}`,
    html: `
      <h1>Hello ${data.userName},</h1>
      <p>You have received a new message from <strong>${data.senderName}</strong> regarding your item: <strong>${data.itemTitle}</strong></p>
      <p>Message preview: "${data.messagePreview.substring(0, 100)}${data.messagePreview.length > 100 ? '...' : ''}"</p>
      <p>Please log in to your CampusReunite account to reply.</p>
      <p>- The CampusReunite Team</p>
    `
  }),
  itemClaimed: (data: { itemTitle: string, userName: string, claimerName: string }) => ({
    subject: `Your item has been claimed: ${data.itemTitle}`,
    html: `
      <h1>Hello ${data.userName},</h1>
      <p>Your item <strong>${data.itemTitle}</strong> has been claimed by <strong>${data.claimerName}</strong>.</p>
      <p>Please log in to your CampusReunite account to review the claim and take appropriate action.</p>
      <p>- The CampusReunite Team</p>
    `
  })
};

/**
 * Sends an email using specified template
 */
export async function sendEmail(to: string, templateName: keyof typeof templates, data: any): Promise<boolean> {
  if (!emailConfig.enabled || !transporter) {
    log(`Email sending skipped: ${templateName} to ${to}`, 'email');
    return false;
  }
  
  try {
    // Get template
    const template = templates[templateName];
    if (!template) {
      throw new Error(`Email template "${templateName}" not found`);
    }
    
    const { subject, html } = template(data);
    
    // Send email
    await transporter.sendMail({
      from: emailConfig.from,
      to,
      subject,
      html
    });
    
    log(`Email sent: ${templateName} to ${to}`, 'email');
    return true;
  } catch (error) {
    log(`Email sending failed: ${(error as Error).message}`, 'email');
    return false;
  }
}

/**
 * Queue emails for batch sending to avoid rate limits
 */
interface QueuedEmail {
  to: string;
  templateName: keyof typeof templates;
  data: any;
  attemptCount: number;
}

const emailQueue: QueuedEmail[] = [];
const MAX_RETRIES = 3;

export function queueEmail(to: string, templateName: keyof typeof templates, data: any): void {
  emailQueue.push({
    to,
    templateName,
    data,
    attemptCount: 0
  });
}

// Process the email queue periodically
if (emailConfig.enabled) {
  setInterval(async () => {
    if (emailQueue.length === 0) return;
    
    const email = emailQueue.shift();
    if (!email) return;
    
    const success = await sendEmail(email.to, email.templateName, email.data);
    
    if (!success && email.attemptCount < MAX_RETRIES) {
      // Put back in queue with increased retry count
      emailQueue.push({
        ...email,
        attemptCount: email.attemptCount + 1
      });
    }
  }, 5000); // Process one email every 5 seconds
}
