const nodemailer = require('nodemailer');

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'chaitanyapawar42244@gmail.com';

/**
 * Format custom order details into a readable plain-text summary.
 */
const formatOrderText = (customReq) => {
  const colors = Array.isArray(customReq.preferredColors) && customReq.preferredColors.length > 0
    ? customReq.preferredColors.join(', ')
    : 'Not specified';

  const refs = Array.isArray(customReq.referenceImages) && customReq.referenceImages.length > 0
    ? customReq.referenceImages.join(', ')
    : 'None';

  return [
    `New Custom Bouquet Request - Arya's Petals`,
    `----------------------------------------`,
    `Customer Name: ${customReq.name}`,
    `Phone / WhatsApp: ${customReq.phone}`,
    `Email: ${customReq.email}`,
    `Occasion: ${customReq.occasion || 'General'}`,
    `Budget: ₹${Number(customReq.budget || 0).toLocaleString('en-IN')}`,
    `Preferred Colors: ${colors}`,
    `Description: ${customReq.description || 'No description provided'}`,
    `Reference Images: ${refs}`,
    `Status: ${customReq.status || 'New'}`
  ].join('\n');
};

/**
 * Send Gmail notification to admin.
 */
const sendAdminEmail = async (customReq) => {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;

  if (!user || !pass) {
    console.warn('[NotifyAdmin] GMAIL_USER or GMAIL_APP_PASSWORD not set in .env; skipping email.');
    return;
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { user, pass },
    tls: {
      rejectUnauthorized: process.env.NODE_ENV === 'production'
    }
  });

  const colors = Array.isArray(customReq.preferredColors) && customReq.preferredColors.length > 0
    ? customReq.preferredColors.join(', ')
    : 'Not specified';

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #222;">
      <h2 style="color: #b4536b;">New Custom Bouquet Request</h2>
      <p>A customer has submitted a custom order request on <strong>Arya's Petals</strong>.</p>
      <table style="width: 100%; border-collapse: collapse; margin-top: 12px;">
        <tr><td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Name</strong></td><td style="padding: 8px; border-bottom: 1px solid #eee;">${customReq.name}</td></tr>
        <tr><td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Phone / WhatsApp</strong></td><td style="padding: 8px; border-bottom: 1px solid #eee;">${customReq.phone}</td></tr>
        <tr><td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Email</strong></td><td style="padding: 8px; border-bottom: 1px solid #eee;">${customReq.email}</td></tr>
        <tr><td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Occasion</strong></td><td style="padding: 8px; border-bottom: 1px solid #eee;">${customReq.occasion || 'General'}</td></tr>
        <tr><td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Budget</strong></td><td style="padding: 8px; border-bottom: 1px solid #eee;">₹${Number(customReq.budget || 0).toLocaleString('en-IN')}</td></tr>
        <tr><td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Preferred Colors</strong></td><td style="padding: 8px; border-bottom: 1px solid #eee;">${colors}</td></tr>
        <tr><td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Description</strong></td><td style="padding: 8px; border-bottom: 1px solid #eee;">${customReq.description || 'No description provided'}</td></tr>
      </table>
    </div>
  `;

  await transporter.sendMail({
    from: `"Arya's Petals" <${user}>`,
    to: ADMIN_EMAIL,
    replyTo: customReq.email,
    subject: `New Custom Order Request from ${customReq.name} (${customReq.occasion || 'General'})`,
    text: formatOrderText(customReq),
    html
  });

  console.log(`[NotifyAdmin] Email sent to ${ADMIN_EMAIL}`);
};

/**
 * Send password reset OTP to admin Gmail.
 */
const sendAdminPasswordResetEmail = async (otp) => {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;

  if (!user || !pass) {
    throw new Error('Email service is not configured. Please set GMAIL_USER and GMAIL_APP_PASSWORD in server/.env');
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { user, pass },
    tls: {
      rejectUnauthorized: process.env.NODE_ENV === 'production'
    }
  });

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; color: #222; border: 1px solid #eee; border-radius: 12px; padding: 24px;">
      <h2 style="color: #4f46e5; margin-top: 0;">Admin Password Reset</h2>
      <p>Use the verification code below to reset your <strong>Arya's Petals</strong> admin password. This code is valid for <strong>10 minutes</strong>.</p>
      <div style="margin: 24px 0; text-align: center;">
        <span style="display: inline-block; font-size: 32px; letter-spacing: 8px; font-weight: bold; color: #111; background: #f3f4f6; padding: 12px 24px; border-radius: 10px;">
          ${otp}
        </span>
      </div>
      <p style="font-size: 12px; color: #666;">If you did not request a password reset, you can safely ignore this email.</p>
    </div>
  `;

  await transporter.sendMail({
    from: `"Arya's Petals Admin" <${user}>`,
    to: ADMIN_EMAIL,
    subject: `Arya's Petals Admin Password Reset Code: ${otp}`,
    text: `Your Arya's Petals admin password reset code is: ${otp}\n\nThis code is valid for 10 minutes. If you did not request this, ignore this email.`,
    html
  });

  console.log(`[NotifyAdmin] Password reset OTP sent to ${ADMIN_EMAIL}`);
};

/**
 * Notify admin via Gmail without blocking or failing the request.
 */
const notifyAdminCustomRequest = async (customReq) => {
  try {
    await sendAdminEmail(customReq);
  } catch (err) {
    console.error('[NotifyAdmin] Email notification failed:', err?.message || err);
  }
};

module.exports = { notifyAdminCustomRequest, sendAdminPasswordResetEmail, formatOrderText, ADMIN_EMAIL };
