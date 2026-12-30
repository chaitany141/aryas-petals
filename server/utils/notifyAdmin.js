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
    auth: { user, pass }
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
 * Notify admin via Gmail without blocking or failing the request.
 */
const notifyAdminCustomRequest = async (customReq) => {
  try {
    await sendAdminEmail(customReq);
  } catch (err) {
    console.error('[NotifyAdmin] Email notification failed:', err?.message || err);
  }
};

module.exports = { notifyAdminCustomRequest, formatOrderText };
