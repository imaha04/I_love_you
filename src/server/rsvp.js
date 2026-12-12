import content from '../data/content.js';

function result(status) {
  return Response.json({ ok: status === 200 }, {
    status,
    headers: { 'Cache-Control': 'no-store' },
  });
}

export async function handleRsvp(request) {
  if (request.method !== 'POST') {
    return new Response(null, { status: 405, headers: { Allow: 'POST' } });
  }

  // Browsers must submit from the invitation itself.
  if (request.headers.get('origin') !== new URL(request.url).origin) return result(403);
  const mediaType = request.headers.get('content-type')?.split(';')[0].trim().toLowerCase();
  if (mediaType !== 'application/json') return result(415);
  if (Number(request.headers.get('content-length')) > 128) return result(413);

  let answer;
  try {
    const body = await request.text();
    if (body.length > 128) return result(413);
    answer = JSON.parse(body)?.answer;
  } catch {
    return result(400);
  }
  if (answer !== 'yes' && answer !== 'no') return result(400);

  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
  if (!/^\d+:[\w-]+$/.test(token ?? '') || !/^-?\d+$/.test(chatId ?? '')) {
    return result(503);
  }

  const label = answer === 'yes' ? content.response.yesLabel : content.response.noLabel;
  try {
    const delivery = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: `${content.couple.name1} и ${content.couple.name2}\nОтвет на приглашение: ${label}`,
      }),
      redirect: 'error',
      signal: AbortSignal.timeout(6500),
    });
    const response = await delivery.json().catch(() => null);
    if (!delivery.ok || response?.ok !== true) {
      console.error('RSVP Telegram rejected delivery', {
        status: delivery.status,
        telegramCode: Number.isInteger(response?.error_code) ? response.error_code : null,
      });
      return result(502);
    }
    return result(200);
  } catch (error) {
    // Fetch errors can contain the request URL, which includes the bot token.
    const message = error instanceof Error ? error.message : '';
    const reason = /block|forbid|denied|not allowed|restricted|egress|policy/i.test(message)
      ? 'network-policy'
      : /abort|timeout/i.test(`${error?.name} ${message}`)
        ? 'timeout'
        : /not a function|not defined|illegal invocation/i.test(message)
          ? 'runtime-api'
          : 'transport';
    console.error('RSVP Telegram request failed', { reason });
    return result(502);
  }
}
