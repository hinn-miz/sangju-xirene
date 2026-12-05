const crypto = require('crypto');

function sha256(value) {
  if (!value) return undefined;
  return crypto.createHash('sha256').update(String(value).trim().toLowerCase()).digest('hex');
}

function normalizeKoreanPhone(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('82')) return digits;
  if (digits.startsWith('0')) return '82' + digits.slice(1);
  return '82' + digits;
}

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method Not Allowed' }) };
  }

  const pixelId = process.env.META_PIXEL_ID || '1586863759875067';
  const accessToken = process.env.META_ACCESS_TOKEN;

  if (!accessToken) {
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ok: false, reason: 'META_ACCESS_TOKEN not configured' })
    };
  }

  try {
    const body = JSON.parse(event.body || '{}');
    const clientIp =
      event.headers['x-nf-client-connection-ip'] ||
      (event.headers['x-forwarded-for'] || '').split(',')[0].trim() ||
      '';
    const userAgent = event.headers['user-agent'] || '';

    const normalizedPhone = normalizeKoreanPhone(body.phone);
    const userData = {
      client_ip_address: clientIp || undefined,
      client_user_agent: userAgent || undefined,
      fbp: body.fbp || undefined,
      fbc: body.fbc || undefined
    };

    if (normalizedPhone) {
      userData.ph = [sha256(normalizedPhone)];
    }
    if (body.name) {
      userData.fn = [sha256(body.name)];
    }

    const eventPayload = {
      data: [
        {
          event_name: body.event_name || 'Lead',
          event_time: Math.floor(Date.now() / 1000),
          event_id: body.event_id || undefined,
          action_source: 'website',
          event_source_url: body.event_source_url || 'https://xirene-sangju.netlify.app/',
          user_data: userData,
          custom_data: {
            content_name: body.interestType || '상주자이르네',
            content_category: body.consultMode || 'VIP 방문예약'
          }
        }
      ]
    };

    if (process.env.META_TEST_EVENT_CODE) {
      eventPayload.test_event_code = process.env.META_TEST_EVENT_CODE;
    }

    const url = `https://graph.facebook.com/v21.0/${pixelId}/events?access_token=${encodeURIComponent(accessToken)}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(eventPayload)
    });
    const result = await res.json();

    return {
      statusCode: res.ok ? 200 : 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ok: res.ok, result })
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ok: false, error: err.message })
    };
  }
};
