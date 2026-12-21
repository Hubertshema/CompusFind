const {
  passwordChangedTemplate,
  passwordResetTemplate,
  welcomeTemplate,
} = require('../src/email-templates');

describe('CampusFind email templates', () => {
  it.each([
    ['password reset', () => passwordResetTemplate({ resetUrl: 'https://example.com/reset', expiresInMinutes: 30 })],
    ['password changed', () => passwordChangedTemplate({ userName: 'Alex' })],
    ['welcome', () => welcomeTemplate({ userName: 'Alex' })],
  ])('uses the CampusFind brand in the %s email', (_name, renderTemplate) => {
    const html = renderTemplate();

    expect(html).toContain('<title>');
    expect(html).toContain('CampusFind');
    expect(html).toContain('#1877f2');
    expect(html).toContain('#ffcc4d');
    expect(html).toContain('src="cid:campusfind-logo"');
    expect(html).toContain('alt="CampusFind logo"');
    expect(html).toContain('Campus Lost &amp; Found');
  });

  it('escapes user-provided values in the HTML email bodies', () => {
    const html = passwordChangedTemplate({ userName: '<img src=x onerror=alert(1)>' });

    expect(html).toContain('&lt;img src=x onerror=alert(1)&gt;');
    expect(html).not.toContain('<img src=x');
  });

  it('escapes reset links in HTML attributes and displays the expiry clearly', () => {
    const html = passwordResetTemplate({
      resetUrl: 'https://example.com/reset?token=abc&next=home',
      expiresInMinutes: 30,
    });

    expect(html).toContain('href="https://example.com/reset?token=abc&amp;next=home"');
    expect(html).toContain('expires in <strong>30 minutes</strong>');
    expect(html).toContain('Your password will remain unchanged.');
  });
});
