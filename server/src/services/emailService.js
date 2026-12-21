const nodemailer = require('nodemailer');
const path = require('path');

require('dotenv').config({ path: path.resolve(__dirname, '../../.env'), quiet: true });

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const logoAttachment = {
  filename: 'campusfind-icon.png',
  path: path.resolve(__dirname, '../email-templates/assets/campusfind-icon.png'),
  cid: 'campusfind-logo',
  contentDisposition: 'inline',
};

const sendEmail = async ({ to, subject, html, text }) => {
  const mailOptions = {
    from: process.env.EMAIL_FROM || 'CampusFind <noreply@campusfind.edu>',
    to,
    subject,
    html,
    text,
    ...(html && html.includes('src="cid:campusfind-logo"') ? { attachments: [logoAttachment] } : {}),
  };

  const info = await transporter.sendMail(mailOptions);
  return info;
};

const verifyConnection = async () => {
  await transporter.verify();
};

module.exports = {
  sendEmail,
  verifyConnection,
};
