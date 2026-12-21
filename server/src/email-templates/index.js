const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };

    return entities[character];
  });

const emailLayout = ({ title, preheader, content }) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} - CampusFind</title>
</head>
<body style="margin:0;padding:0;background-color:#f0f2f5;color:#1c1e21;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;line-height:1.6;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${preheader}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f0f2f5;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:560px;background-color:#ffffff;border:1px solid #e4e6eb;border-top:4px solid #1877f2;border-radius:12px;">
          <tr>
            <td style="padding:24px 32px 18px;">
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="border-bottom:2px solid #ffcc4d;">
                <tr>
                  <td valign="middle" style="padding:0 12px 12px 0;">
                    <img src="cid:campusfind-logo" alt="CampusFind logo" width="44" height="44" style="display:block;width:44px;height:44px;">
                  </td>
                  <td valign="middle" style="padding:0 0 12px;color:#1c1e21;font-size:20px;font-weight:700;">CampusFind</td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:12px 32px 28px;">
              ${content}
            </td>
          </tr>
          <tr>
            <td align="center" style="padding:20px 24px;border-top:2px solid #ffcc4d;color:#65676b;font-size:12px;text-align:center;">
              <img src="cid:campusfind-logo" alt="CampusFind logo" width="28" height="28" style="display:block;width:28px;height:28px;margin:0 auto 8px;">
              <strong style="color:#1877f2;font-size:14px;">CampusFind</strong><br>
              Campus Lost &amp; Found<br>
              <span style="display:inline-block;margin-top:8px;">This is an automated message. Please do not reply.</span>
            </td>
          </tr>
        </table>
        <p style="margin:16px 0 0;color:#8a8d91;font-size:12px;text-align:center;">&copy; ${new Date().getFullYear()} CampusFind</p>
      </td>
    </tr>
  </table>
</body>
</html>
`;

const passwordResetTemplate = ({ resetUrl, expiresInMinutes }) =>
  emailLayout({
    title: 'Reset your password',
    preheader: 'Follow the secure link to reset your CampusFind password.',
    content: `
      <h1 style="margin:0 0 12px;color:#1c1e21;font-size:24px;line-height:1.3;">Reset your password</h1>
      <p style="margin:0 0 24px;color:#65676b;font-size:15px;">
        We received a request to reset the password for your CampusFind account. Use the button below to choose a new password.
      </p>
      <p style="margin:0 0 24px;">
        <a href="${escapeHtml(resetUrl)}" style="display:inline-block;padding:12px 24px;border-radius:8px;background-color:#1877f2;color:#ffffff;font-size:15px;font-weight:700;text-decoration:none;">Reset password</a>
      </p>
      <p style="margin:0 0 16px;color:#65676b;font-size:14px;">
        For your security, this link expires in <strong>${escapeHtml(expiresInMinutes)} minutes</strong> and can only be used once.
      </p>
      <p style="margin:0;color:#65676b;font-size:13px;">
        If you did not request a reset, ignore this email. Your password will remain unchanged.
      </p>
      <p style="margin:20px 0 0;color:#8a8d91;font-size:12px;word-break:break-all;">
        Button not working? Copy and paste this link into your browser:<br>
        <a href="${escapeHtml(resetUrl)}" style="color:#1877f2;">${escapeHtml(resetUrl)}</a>
      </p>
    `,
  });

const passwordChangedTemplate = ({ userName }) =>
  emailLayout({
    title: 'Password changed',
    preheader: 'Your CampusFind account password was updated.',
    content: `
      <h1 style="margin:0 0 12px;color:#1c1e21;font-size:24px;line-height:1.3;">Your password was changed</h1>
      <p style="margin:0 0 16px;color:#65676b;font-size:15px;">
        Hi ${escapeHtml(userName)}, the password for your CampusFind account was successfully updated.
      </p>
      <p style="margin:0;color:#65676b;font-size:14px;">
        If you did not make this change, contact your campus administrator as soon as possible.
      </p>
    `,
  });

const welcomeTemplate = ({ userName }) =>
  emailLayout({
    title: 'Welcome to CampusFind',
    preheader: 'Find, report, and reunite with lost belongings on campus.',
    content: `
      <h1 style="margin:0 0 12px;color:#1c1e21;font-size:24px;line-height:1.3;">Welcome to CampusFind</h1>
      <p style="margin:0 0 16px;color:#65676b;font-size:15px;">
        Hi ${escapeHtml(userName)}, we're glad you're here.
      </p>
      <p style="margin:0;color:#65676b;font-size:14px;">
        CampusFind helps your campus community report lost items, share found belongings, and get them back to their owners.
      </p>
    `,
  });

module.exports = {
  passwordResetTemplate,
  passwordChangedTemplate,
  welcomeTemplate,
};
