const { Resend } = require('resend');

const RECIPIENT = process.env.CONSULTATION_RECIPIENT || 'support.payperk@gmail.com';
const FROM = process.env.RESEND_FROM_EMAIL;
const submissionWindow = new Map();

function clean(value, maxLength) {
  return String(value || '').replace(/\u0000/g, '').replace(/\s+/g, ' ').trim().slice(0, maxLength);
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  })[character]);
}

function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(value);
}

function getClientIp(request) {
  const forwarded = request.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded) return forwarded.split(',')[0].trim();
  return request.headers['x-real-ip'] || request.socket?.remoteAddress || 'unknown';
}

module.exports = async function handler(request, response) {
  console.info('[consultation] Endpoint reached', {
    method: request.method,
    hasBody: Boolean(request.body)
  });

  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST');
    return response.status(405).json({ error: 'Method not allowed.' });
  }

  const body = request.body || {};
  console.info('[consultation] Form submission received', {
    hasName: Boolean(clean(body.name, 100)),
    hasEmail: Boolean(clean(body.email, 254)),
    consentProvided: body.consent === true
  });

  if (!process.env.RESEND_API_KEY) {
    console.error('[consultation] Configuration missing', {
      resendApiKeyConfigured: false,
      resendFromEmailConfigured: Boolean(FROM)
    });
    return response.status(500).json({ error: 'Email service is temporarily unavailable.' });
  }
  if (!FROM) {
    console.error('[consultation] Configuration missing', {
      resendApiKeyConfigured: true,
      resendFromEmailConfigured: false
    });
    return response.status(500).json({ error: 'Email service is temporarily unavailable.' });
  }

  console.info('[consultation] Resend client initialization started');

  if (clean(body.website, 200)) {
    return response.status(400).json({ error: 'Unable to submit your request.' });
  }

  const ip = getClientIp(request);
  const now = Date.now();
  const recent = (submissionWindow.get(ip) || []).filter(timestamp => now - timestamp < 10 * 60 * 1000);
  if (recent.length >= 5) {
    return response.status(429).json({ error: 'Too many requests. Please try again later.' });
  }
  recent.push(now);
  submissionWindow.set(ip, recent);

  const name = clean(body.name, 100);
  const email = clean(body.email, 254).toLowerCase();
  const phone = clean(body.phone, 40);
  const requirements = clean(body.requirements, 3000);

  if (name.length < 2 || name.length > 100) {
    return response.status(400).json({ error: 'Please enter a valid full name.' });
  }
  if (!isEmail(email)) {
    return response.status(400).json({ error: 'Please enter a valid email address.' });
  }
  if (!/^[+\d][\d\s()-]{7,16}$/.test(phone)) {
    return response.status(400).json({ error: 'Please enter a valid phone number.' });
  }
  if (requirements.length < 3) {
    return response.status(400).json({ error: 'Please tell us about your consultation requirements.' });
  }
  if (body.consent !== true) {
    return response.status(400).json({ error: 'Please agree before submitting.' });
  }

  const spamText = `${name} ${email} ${phone} ${requirements}`.toLowerCase();
  if (/(https?:\/\/|www\.|bitcoin|crypto investment|casino|loan offer)/i.test(spamText)) {
    return response.status(400).json({ error: 'Unable to submit your request.' });
  }

  const submittedAt = new Date().toISOString();
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safePhone = escapeHtml(phone);
  const safeRequirements = escapeHtml(requirements).replace(/\n/g, '<br>');

  const html = `
<!doctype html>
<html>
  <body style="margin:0;background:#f3f1eb;font-family:Arial,sans-serif;color:#151515">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 16px">
      <tr><td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:640px;background:#ffffff;border-top:4px solid #c5a15b">
          <tr><td style="padding:28px 32px;border-bottom:1px solid #e8e4da">
            <div style="font-family:Georgia,'Times New Roman',serif;font-size:28px;letter-spacing:3px;color:#98743c">PAYPERK</div>
            <div style="margin-top:8px;font-size:14px;color:#666">New Consultation Booking</div>
          </td></tr>
          <tr><td style="padding:28px 32px">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="font-size:15px;line-height:1.6">
              <tr><td style="padding:8px 0;width:180px;color:#777">Customer name</td><td style="padding:8px 0"><strong>${safeName}</strong></td></tr>
              <tr><td style="padding:8px 0;color:#777">Email address</td><td style="padding:8px 0"><a href="mailto:${safeEmail}" style="color:#98743c">${safeEmail}</a></td></tr>
              <tr><td style="padding:8px 0;color:#777">Phone number</td><td style="padding:8px 0">${safePhone}</td></tr>
              <tr><td style="padding:8px 0;color:#777">Consultation requirements</td><td style="padding:8px 0">${safeRequirements}</td></tr>
              <tr><td style="padding:8px 0;color:#777">Submission timestamp</td><td style="padding:8px 0">${escapeHtml(submittedAt)} UTC</td></tr>
            </table>
          </td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`;

  const text = [
    'New PayPerk Consultation Booking',
    '',
    `Customer name: ${name}`,
    `Email address: ${email}`,
    `Phone number: ${phone}`,
    `Consultation requirements: ${requirements}`,
    `Submission timestamp: ${submittedAt} UTC`
  ].join('\n');

  try {
    const resend = new Resend(process.env.RESEND_API_KEY);
    console.info('[consultation] Resend client initialized');
    console.info('[consultation] Resend send request attempted');
    const { data, error } = await resend.emails.send({
      from: FROM,
      to: [RECIPIENT],
      replyTo: [email],
      subject: 'New PayPerk Consultation Booking',
      html,
      text
    });
    if (error) {
      console.error('[consultation] Resend response received with error', {
        errorName: error.name || 'unknown',
        errorStatus: error.statusCode || error.status || null
      });
      return response.status(502).json({ error: 'We could not send your request. Please try again.' });
    }
    console.info('[consultation] Resend response received', {
      emailAccepted: Boolean(data?.id)
    });
    return response.status(200).json({ ok: true, id: data?.id || null });
  } catch (error) {
    console.error('[consultation] Resend delivery failed', {
      errorName: error?.name || 'unknown',
      errorStatus: error?.statusCode || error?.status || null
    });
    return response.status(502).json({ error: 'We could not send your request. Please try again.' });
  }
};
