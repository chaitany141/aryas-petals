const crypto = require('crypto');
const Admin = require('../models/Admin');
const jwt = require('jsonwebtoken');
const { sendAdminPasswordResetEmail, ADMIN_EMAIL } = require('../utils/notifyAdmin');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'arya_blooms_secret_jwt_key_2026_production', {
    expiresIn: '30d'
  });
};

const loginAdmin = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    const admin = await Admin.findOne({ email: email.toLowerCase() });

    if (!admin) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const isMatch = await admin.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const token = generateToken(admin._id);

    res.status(200).json({
      success: true,
      token,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role
      }
    });
  } catch (error) {
    next(error);
  }
};

const getMe = async (req, res) => {
  res.status(200).json({
    success: true,
    admin: req.admin
  });
};

const hashOtp = (otp) => crypto.createHash('sha256').update(String(otp)).digest('hex');

const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body || {};
    let admin = null;

    if (email && email.trim()) {
      admin = await Admin.findOne({ email: email.trim().toLowerCase() });
    }
    // Fallback to primary admin account so the reset OTP can always be sent to ADMIN_EMAIL
    if (!admin) {
      admin = await Admin.findOne({ role: 'admin' });
    }

    if (!admin) {
      return res.status(404).json({ success: false, message: 'Admin account not found.' });
    }

    const otp = crypto.randomInt(100000, 1000000).toString();
    admin.resetOtpHash = hashOtp(otp);
    admin.resetOtpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    await admin.save({ validateBeforeSave: false });

    await sendAdminPasswordResetEmail(otp);

    res.status(200).json({
      success: true,
      message: `Verification code sent to ${ADMIN_EMAIL}. It expires in 10 minutes.`
    });
  } catch (error) {
    console.error('[ForgotPassword Error]:', error.message || error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to send verification email.'
    });
  }
};

const resetPassword = async (req, res, next) => {
  try {
    const { email, otp, newPassword } = req.body || {};

    if (!otp || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Verification code and new password are required.'
      });
    }

    if (String(newPassword).length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters long.'
      });
    }

    let admin = null;
    if (email && email.trim()) {
      admin = await Admin.findOne({ email: email.trim().toLowerCase() });
    }
    if (!admin) {
      admin = await Admin.findOne({ role: 'admin' });
    }

    if (!admin || !admin.resetOtpHash || !admin.resetOtpExpiry) {
      return res.status(400).json({
        success: false,
        message: 'No active password reset request. Please request a new verification code.'
      });
    }

    if (admin.resetOtpExpiry.getTime() < Date.now()) {
      admin.resetOtpHash = null;
      admin.resetOtpExpiry = null;
      await admin.save({ validateBeforeSave: false });
      return res.status(400).json({
        success: false,
        message: 'Verification code has expired. Please request a new one.'
      });
    }

    if (hashOtp(otp.trim()) !== admin.resetOtpHash) {
      return res.status(400).json({
        success: false,
        message: 'Invalid verification code.'
      });
    }

    // pre('save') hook on Admin model will bcrypt-hash and store the new password in MongoDB
    admin.password = newPassword;
    admin.resetOtpHash = null;
    admin.resetOtpExpiry = null;
    await admin.save();

    res.status(200).json({
      success: true,
      message: 'Password updated successfully! You can now sign in with your new password.'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  loginAdmin,
  getMe,
  forgotPassword,
  resetPassword
};
