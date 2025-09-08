import sgMail from '@sendgrid/mail';
import crypto from 'crypto';

if (process.env.SENDGRID_API_KEY) {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);
}

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export class EmailService {
  private fromEmail = 'noreply@dellore.com'; // Replace with your verified sender

  async sendEmail({ to, subject, html, text }: EmailOptions): Promise<boolean> {
    if (!process.env.SENDGRID_API_KEY) {
      console.warn('SendGrid API key not configured. Email not sent:', { to, subject });
      return false;
    }

    try {
      await sgMail.send({
        to,
        from: this.fromEmail,
        subject,
        html,
        text: text || html.replace(/<[^>]*>/g, ''), // Strip HTML as fallback
      });
      console.log('Email sent successfully to:', to);
      return true;
    } catch (error) {
      console.error('Failed to send email:', error);
      return false;
    }
  }

  async sendPasswordResetEmail(email: string, token: string, userName: string): Promise<boolean> {
    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:5000'}/reset-password?token=${token}`;
    
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Reset Your Password - Dellore</title>
          <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f8f9fa; }
            .container { max-width: 600px; margin: 0 auto; background-color: white; }
            .header { background-color: #000; color: white; padding: 40px 30px; text-align: center; }
            .content { padding: 40px 30px; }
            .button { display: inline-block; background-color: #000; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .footer { background-color: #f8f9fa; padding: 20px 30px; text-align: center; color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>DELLORE</h1>
              <p>Luxury Fashion</p>
            </div>
            <div class="content">
              <h2>Reset Your Password</h2>
              <p>Hello ${userName},</p>
              <p>We received a request to reset your password for your Dellore account. Click the button below to create a new password:</p>
              <a href="${resetUrl}" class="button">Reset Password</a>
              <p>If you didn't request this password reset, please ignore this email. Your password will remain unchanged.</p>
              <p>This link will expire in 1 hour for security reasons.</p>
              <p>If the button doesn't work, copy and paste this link into your browser:</p>
              <p style="word-break: break-all; color: #666;">${resetUrl}</p>
            </div>
            <div class="footer">
              <p>&copy; 2025 Dellore. All rights reserved.</p>
              <p>Luxury fashion for the discerning customer</p>
            </div>
          </div>
        </body>
      </html>
    `;

    const text = `
      Reset Your Password - Dellore
      
      Hello ${userName},
      
      We received a request to reset your password for your Dellore account.
      
      Please visit this link to create a new password:
      ${resetUrl}
      
      If you didn't request this password reset, please ignore this email.
      This link will expire in 1 hour for security reasons.
      
      © 2025 Dellore. All rights reserved.
    `;

    return this.sendEmail({
      to: email,
      subject: 'Reset Your Password - Dellore',
      html,
      text,
    });
  }

  async sendEmailVerificationEmail(email: string, token: string, userName: string): Promise<boolean> {
    const verifyUrl = `${process.env.FRONTEND_URL || 'http://localhost:5000'}/verify-email?token=${token}`;
    
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Verify Your Email - Dellore</title>
          <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f8f9fa; }
            .container { max-width: 600px; margin: 0 auto; background-color: white; }
            .header { background-color: #000; color: white; padding: 40px 30px; text-align: center; }
            .content { padding: 40px 30px; }
            .button { display: inline-block; background-color: #000; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .footer { background-color: #f8f9fa; padding: 20px 30px; text-align: center; color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>DELLORE</h1>
              <p>Luxury Fashion</p>
            </div>
            <div class="content">
              <h2>Welcome to Dellore!</h2>
              <p>Hello ${userName},</p>
              <p>Thank you for joining Dellore, your destination for luxury fashion. To complete your registration, please verify your email address:</p>
              <a href="${verifyUrl}" class="button">Verify Email</a>
              <p>Once verified, you'll have full access to:</p>
              <ul>
                <li>Exclusive luxury fashion collections</li>
                <li>Personalized recommendations</li>
                <li>Early access to sales and new arrivals</li>
                <li>Fast and secure checkout</li>
              </ul>
              <p>If the button doesn't work, copy and paste this link into your browser:</p>
              <p style="word-break: break-all; color: #666;">${verifyUrl}</p>
            </div>
            <div class="footer">
              <p>&copy; 2025 Dellore. All rights reserved.</p>
              <p>Luxury fashion for the discerning customer</p>
            </div>
          </div>
        </body>
      </html>
    `;

    return this.sendEmail({
      to: email,
      subject: 'Welcome to Dellore - Verify Your Email',
      html,
    });
  }

  async sendWelcomeEmail(email: string, userName: string): Promise<boolean> {
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Welcome to Dellore</title>
          <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f8f9fa; }
            .container { max-width: 600px; margin: 0 auto; background-color: white; }
            .header { background-color: #000; color: white; padding: 40px 30px; text-align: center; }
            .content { padding: 40px 30px; }
            .button { display: inline-block; background-color: #000; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .footer { background-color: #f8f9fa; padding: 20px 30px; text-align: center; color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>DELLORE</h1>
              <p>Luxury Fashion</p>
            </div>
            <div class="content">
              <h2>Welcome to the Dellore Family!</h2>
              <p>Hello ${userName},</p>
              <p>We're thrilled to welcome you to Dellore, where luxury meets style. Your account is now ready, and you have access to our exclusive collection of premium fashion.</p>
              <a href="${process.env.FRONTEND_URL || 'http://localhost:5000'}" class="button">Start Shopping</a>
              <h3>What's Next?</h3>
              <ul>
                <li><strong>Explore Collections:</strong> Discover our curated luxury pieces</li>
                <li><strong>Create Your Wishlist:</strong> Save items you love for later</li>
                <li><strong>Get Personalized:</strong> Receive recommendations based on your style</li>
                <li><strong>Stay Updated:</strong> Be first to know about new arrivals and exclusive sales</li>
              </ul>
              <p>If you have any questions, our customer service team is here to help. Simply reply to this email or contact us through the website.</p>
            </div>
            <div class="footer">
              <p>&copy; 2025 Dellore. All rights reserved.</p>
              <p>Luxury fashion for the discerning customer</p>
            </div>
          </div>
        </body>
      </html>
    `;

    return this.sendEmail({
      to: email,
      subject: 'Welcome to Dellore - Your Luxury Fashion Journey Begins',
      html,
    });
  }

  async sendOrderConfirmationEmail(email: string, orderDetails: any): Promise<boolean> {
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Order Confirmation - Dellore</title>
          <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f8f9fa; }
            .container { max-width: 600px; margin: 0 auto; background-color: white; }
            .header { background-color: #000; color: white; padding: 40px 30px; text-align: center; }
            .content { padding: 40px 30px; }
            .order-details { background-color: #f8f9fa; padding: 20px; margin: 20px 0; border-radius: 5px; }
            .footer { background-color: #f8f9fa; padding: 20px 30px; text-align: center; color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>DELLORE</h1>
              <p>Order Confirmation</p>
            </div>
            <div class="content">
              <h2>Thank You for Your Order!</h2>
              <p>Hello ${orderDetails.firstName},</p>
              <p>We've received your order and are preparing it for shipment. Here are your order details:</p>
              <div class="order-details">
                <p><strong>Order Number:</strong> ${orderDetails.orderNumber}</p>
                <p><strong>Order Total:</strong> GHS ${orderDetails.total}</p>
                <p><strong>Estimated Delivery:</strong> 3-5 business days</p>
              </div>
              <p>You'll receive another email with tracking information once your order ships.</p>
            </div>
            <div class="footer">
              <p>&copy; 2025 Dellore. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `;

    return this.sendEmail({
      to: email,
      subject: `Order Confirmation #${orderDetails.orderNumber} - Dellore`,
      html,
    });
  }

  generateSecureToken(): string {
    return crypto.randomBytes(32).toString('hex');
  }
}

export const emailService = new EmailService();