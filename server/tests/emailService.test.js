const fs = require('fs');
const path = require('path');

jest.mock('nodemailer', () => ({
  createTransport: jest.fn(() => ({
    sendMail: jest.fn(),
    verify: jest.fn(),
  })),
}));

const nodemailer = require('nodemailer');
const { sendEmail } = require('../src/services/emailService');

describe('email service', () => {
  const transporter = nodemailer.createTransport.mock.results[0].value;

  beforeEach(() => {
    transporter.sendMail.mockClear().mockResolvedValue({ accepted: ['student@example.com'] });
  });

  it('attaches the CampusFind logo inline when the HTML references it', async () => {
    const logoPath = path.resolve(__dirname, '../src/email-templates/assets/campusfind-icon.png');

    await sendEmail({
      to: 'student@example.com',
      subject: 'Welcome',
      html: '<img src="cid:campusfind-logo" alt="CampusFind logo">',
      text: 'Welcome to CampusFind.',
    });

    expect(fs.existsSync(logoPath)).toBe(true);
    expect(transporter.sendMail.mock.calls[0][0].attachments).toEqual([
      expect.objectContaining({
        filename: 'campusfind-icon.png',
        path: logoPath,
        cid: 'campusfind-logo',
        contentDisposition: 'inline',
      }),
    ]);
  });

  it('does not attach the logo to emails that do not reference it', async () => {
    await sendEmail({
      to: 'student@example.com',
      subject: 'Plain message',
      html: '<p>Hello</p>',
      text: 'Hello',
    });

    expect(transporter.sendMail.mock.calls[0][0].attachments).toBeUndefined();
  });
});
