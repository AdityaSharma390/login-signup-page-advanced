export interface SendMailParams {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail({ to, subject, html }: SendMailParams): Promise<boolean> {
  // Simulating email sending
  console.log('========================================');
  console.log(`✉️ MOCK EMAIL SENT`);
  console.log(`To:      ${to}`);
  console.log(`Subject: ${subject}`);
  console.log(`Body:`);
  console.log(html.replace(/<[^>]*>/g, '')); // Stripped HTML to plain text for terminal readability
  console.log('========================================');

  // In development, we simulate a small network latency
  await new Promise((resolve) => setTimeout(resolve, 500));
  return true;
}

export function getVerificationEmailHtml(name: string, token: string): string {
  const origin = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const verifyUrl = `${origin}/api/auth/verify-email?token=${token}`;
  
  return `
    <div style="font-family: Arial, sans-serif; background-color: #0f172a; color: #f8fafc; padding: 40px; border-radius: 8px; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #6366f1; margin-bottom: 20px;">Welcome to the Platform, ${name}!</h2>
      <p style="font-size: 16px; line-height: 1.6;">Thank you for registering. Please click the button below to verify your email address and activate your account:</p>
      <div style="text-align: center; margin: 30px 0;">
        <a href="${verifyUrl}" style="background-color: #4f46e5; color: #ffffff; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: bold; display: inline-block;">Verify Email Address</a>
      </div>
      <p style="font-size: 14px; color: #94a3b8; line-height: 1.6;">If you didn't create an account, you can safely ignore this email.</p>
      <p style="font-size: 14px; color: #94a3b8; margin-top: 30px; border-top: 1px solid #334155; padding-top: 20px;">Or copy and paste this URL into your browser:<br/><a href="${verifyUrl}" style="color: #6366f1;">${verifyUrl}</a></p>
    </div>
  `;
}

export function getResetPasswordEmailHtml(name: string, token: string): string {
  const origin = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const resetUrl = `${origin}/reset-password?token=${token}`;
  
  return `
    <div style="font-family: Arial, sans-serif; background-color: #0f172a; color: #f8fafc; padding: 40px; border-radius: 8px; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #6366f1; margin-bottom: 20px;">Reset Your Password</h2>
      <p style="font-size: 16px; line-height: 1.6;">Hello ${name},</p>
      <p style="font-size: 16px; line-height: 1.6;">We received a request to reset your password. Click the button below to choose a new password. This link is valid for 1 hour:</p>
      <div style="text-align: center; margin: 30px 0;">
        <a href="${resetUrl}" style="background-color: #4f46e5; color: #ffffff; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: bold; display: inline-block;">Reset Password</a>
      </div>
      <p style="font-size: 14px; color: #94a3b8; line-height: 1.6;">If you did not request a password reset, please ignore this email. Your password will remain unchanged.</p>
      <p style="font-size: 14px; color: #94a3b8; margin-top: 30px; border-top: 1px solid #334155; padding-top: 20px;">Or copy and paste this URL into your browser:<br/><a href="${resetUrl}" style="color: #6366f1;">${resetUrl}</a></p>
    </div>
  `;
}
