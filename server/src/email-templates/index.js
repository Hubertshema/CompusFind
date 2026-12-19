const passwordResetTemplate = ({ resetUrl, expiresInMinutes }) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Reset Your Password - CampusFind</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f4f5f7; color: #1c1e21; line-height: 1.6;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">
    <tr>
      <td align="center" style="padding: 0 0 32px 0;">
        <div style="width: 48px; height: 48px; background-color: #1877f2; border-radius: 12px; display: inline-flex; align-items: center; justify-content: center;">
          <span style="color: #ffffff; font-weight: 800; font-size: 24px;">C</span>
        </div>
      </td>
    </tr>
    <tr>
      <td align="center" style="padding: 0 0 24px 0;">
        <h1 style="margin: 0; font-size: 28px; font-weight: 800; color: #1c1e21; text-align: center;">Reset Your Password</h1>
      </td>
    </tr>
    <tr>
      <td style="padding: 0 0 24px 0; font-size: 16px; color: #65676b; text-align: center;">
        You requested to reset your CampusFind account password. Use the button below to set a new password.
      </td>
    </tr>
    <tr>
      <td align="center" style="padding: 0 0 32px 0;">
        <a href="${resetUrl}" style="display: inline-block; background-color: #1877f2; color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-weight: 700; font-size: 16px;">Reset Password</a>
      </td>
    </tr>
    <tr>
      <td style="padding: 0 0 24px 0; font-size: 14px; color: #65676b; text-align: center;">
        This link will expire in <strong>${expiresInMinutes} minutes</strong>.
      </td>
    </tr>
    <tr>
      <td style="padding: 0 0 24px 0; font-size: 14px; color: #65676b; text-align: center;">
        If you didn't request a password reset, you can safely ignore this email. Your password won't change unless you click the link above.
      </td>
    </tr>
    <tr>
      <td align="center" style="padding: 32px 0 0 0; border-top: 1px solid #e4e6eb;">
        <p style="margin: 0; font-size: 12px; color: #65676b; text-align: center;">
          &copy; ${new Date().getFullYear()} CampusFind &bull; Campus Lost &amp; Found<br>
          This is an automated message, please do not reply to this email.
        </p>
      </td>
    </tr>
  </table>
</body>
</html>
`;

const passwordChangedTemplate = ({ userName }) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Password Changed - CampusFind</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f4f5f7; color: #1c1e21; line-height: 1.6;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">
    <tr>
      <td align="center" style="padding: 0 0 32px 0;">
        <div style="width: 48px; height: 48px; background-color: #1877f2; border-radius: 12px; display: inline-flex; align-items: center; justify-content: center;">
          <span style="color: #ffffff; font-weight: 800; font-size: 24px;">C</span>
        </div>
      </td>
    </tr>
    <tr>
      <td align="center" style="padding: 0 0 24px 0;">
        <h1 style="margin: 0; font-size: 28px; font-weight: 800; color: #1c1e21; text-align: center;">Password Changed</h1>
      </td>
    </tr>
    <tr>
      <td style="padding: 0 0 24px 0; font-size: 16px; color: #65676b; text-align: center;">
        ${userName}, your CampusFind account password has been successfully updated.
      </td>
    </tr>
    <tr>
      <td style="padding: 0 0 24px 0; font-size: 14px; color: #65676b; text-align: center;">
        If you did not make this change, please contact CampusFind support immediately to secure your account.
      </td>
    </tr>
    <tr>
      <td align="center" style="padding: 32px 0 0 0; border-top: 1px solid #e4e6eb;">
        <p style="margin: 0; font-size: 12px; color: #65676b; text-align: center;">
          &copy; ${new Date().getFullYear()} CampusFind &bull; Campus Lost &amp; Found<br>
          This is an automated message, please do not reply to this email.
        </p>
      </td>
    </tr>
  </table>
</body>
</html>
`;

const welcomeTemplate = ({ userName }) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Welcome to CampusFind</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f4f5f7; color: #1c1e21; line-height: 1.6;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">
    <tr>
      <td align="center" style="padding: 0 0 32px 0;">
        <div style="width: 48px; height: 48px; background-color: #1877f2; border-radius: 12px; display: inline-flex; align-items: center; justify-content: center;">
          <span style="color: #ffffff; font-weight: 800; font-size: 24px;">C</span>
        </div>
      </td>
    </tr>
    <tr>
      <td align="center" style="padding: 0 0 24px 0;">
        <h1 style="margin: 0; font-size: 28px; font-weight: 800; color: #1c1e21; text-align: center;">Welcome to CampusFind</h1>
      </td>
    </tr>
    <tr>
      <td style="padding: 0 0 24px 0; font-size: 16px; color: #65676b; text-align: center;">
        Hi ${userName}, welcome to CampusFind &mdash; the Campus Lost &amp; Found community.
      </td>
    </tr>
    <tr>
      <td style="padding: 0 0 32px 0; font-size: 14px; color: #65676b; text-align: center;">
        Start reporting lost or found items, connect with fellow students, and get your belongings back faster.
      </td>
    </tr>
    <tr>
      <td align="center" style="padding: 32px 0 0 0; border-top: 1px solid #e4e6eb;">
        <p style="margin: 0; font-size: 12px; color: #65676b; text-align: center;">
          &copy; ${new Date().getFullYear()} CampusFind &bull; Campus Lost &amp; Found<br>
          This is an automated message, please do not reply to this email.
        </p>
      </td>
    </tr>
  </table>
</body>
</html>
`;

module.exports = {
  passwordResetTemplate,
  passwordChangedTemplate,
  welcomeTemplate,
};
