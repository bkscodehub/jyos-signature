const MAX_BODY_BYTES = 16 * 1024;
const MAX_TOKEN_LENGTH = 2048;
const MAX_AUTHOR_LEN = 60;
const MAX_LOCATION_LEN = 60;
const MAX_COMMENT_LEN = 500;
const EXPECTED_ACTION = 'submit_review';
const TURNSTILE_VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function logEvent(level, event, details = {}) {
  const payload = JSON.stringify({ level, event, ...details });
  if (level === 'error') {
    console.error(payload);
  } else {
    console.log(payload);
  }
}

async function readBoundedJson(request, maxBytes) {
  const contentLength = Number(request.headers.get('content-length') || '0');
  if (contentLength > maxBytes) {
    return { error: 'Request body is too large.', status: 413 };
  }

  if (!request.body) {
    return { error: 'Request body is required.', status: 400 };
  }

  const reader = request.body.getReader();
  const chunks = [];
  let totalBytes = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    totalBytes += value.byteLength;
    if (totalBytes > maxBytes) {
      await reader.cancel();
      return { error: 'Request body is too large.', status: 413 };
    }
    chunks.push(value);
  }

  const merged = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }

  try {
    const data = JSON.parse(new TextDecoder().decode(merged));
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return { error: 'Invalid JSON payload.', status: 400 };
    }
    return { data };
  } catch {
    return { error: 'Invalid JSON payload.', status: 400 };
  }
}

function parseAllowedHostnames(raw) {
  return new Set(
    String(raw || '')
      .split(',')
      .map((host) => host.trim().toLowerCase())
      .filter(Boolean)
  );
}

async function verifyTurnstile({ token, secret, clientIp, allowedHostnames }) {
  if (
    typeof token !== 'string' ||
    token.length === 0 ||
    token.length > MAX_TOKEN_LENGTH ||
    !secret ||
    allowedHostnames.size === 0
  ) {
    return { ok: false, reason: 'missing_or_invalid_config' };
  }

  const form = new URLSearchParams({
    secret,
    response: token,
  });
  if (clientIp) {
    form.set('remoteip', clientIp);
  }

  let result;
  try {
    const res = await fetch(TURNSTILE_VERIFY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      signal: AbortSignal.timeout(10_000),
      body: form,
    });
    if (!res.ok) {
      return { ok: false, reason: `siteverify_http_${res.status}` };
    }
    result = await res.json();
  } catch {
    return { ok: false, reason: 'siteverify_request_failed' };
  }

  const hostname = String(result?.hostname || '').toLowerCase();
  if (
    result?.success !== true ||
    result?.action !== EXPECTED_ACTION ||
    !allowedHostnames.has(hostname)
  ) {
    return {
      ok: false,
      reason: 'siteverify_rejected',
      errorCodes: Array.isArray(result?.['error-codes']) ? result['error-codes'] : [],
      hostname,
      action: result?.action || null,
    };
  }

  return { ok: true };
}

function validateReviewInput(input) {
  const productId = typeof input.productId === 'string' ? input.productId.trim() : '';
  const authorName = typeof input.authorName === 'string' ? input.authorName.trim() : '';
  const location = typeof input.location === 'string' ? input.location.trim() : '';
  const comment = typeof input.comment === 'string' ? input.comment.trim() : '';
  const rating = Number(input.rating);

  if (!productId || productId.length > 80) {
    return { error: 'Please select a valid product.' };
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { error: 'Please select a rating between 1 and 5 stars.' };
  }
  if (!location || location.length > MAX_LOCATION_LEN) {
    return { error: `Location is required and must be ${MAX_LOCATION_LEN} characters or fewer.` };
  }
  if (authorName.length > MAX_AUTHOR_LEN) {
    return { error: `Name must be ${MAX_AUTHOR_LEN} characters or fewer.` };
  }
  if (!comment || comment.length > MAX_COMMENT_LEN) {
    return { error: `Review is required and must be ${MAX_COMMENT_LEN} characters or fewer.` };
  }

  return {
    record: {
      product_id: productId,
      author_name: authorName || null,
      location,
      rating,
      comment,
      is_approved: false,
    },
  };
}

async function handleSubmitReview(request, env) {
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed.' }, 405);
  }

  const contentType = request.headers.get('content-type') || '';
  if (!contentType.toLowerCase().includes('application/json')) {
    return jsonResponse({ error: 'Content-Type must be application/json.' }, 415);
  }

  const clientIp = request.headers.get('cf-connecting-ip') || 'unknown';

  // Server-side per-IP rate limit (configured via wrangler.jsonc ratelimits binding)
  if (env.REVIEW_RATE_LIMITER) {
    const { success } = await env.REVIEW_RATE_LIMITER.limit({ key: clientIp });
    if (!success) {
      logEvent('warn', 'review_rate_limited', { clientIp });
      return jsonResponse(
        { error: 'Too many review attempts. Please wait a minute and try again.' },
        429
      );
    }
  }

  const parsed = await readBoundedJson(request, MAX_BODY_BYTES);
  if (parsed.error) {
    return jsonResponse({ error: parsed.error }, parsed.status);
  }

  const validation = validateReviewInput(parsed.data);
  if (validation.error) {
    return jsonResponse({ error: validation.error }, 400);
  }

  const token = parsed.data['cf-turnstile-response'];
  const allowedHostnames = parseAllowedHostnames(env.TURNSTILE_HOSTNAMES);
  const turnstileCheck = await verifyTurnstile({
    token,
    secret: env.TURNSTILE_SECRET,
    clientIp: clientIp !== 'unknown' ? clientIp : '',
    allowedHostnames,
  });

  if (!turnstileCheck.ok) {
    logEvent('warn', 'review_turnstile_rejected', {
      reason: turnstileCheck.reason,
      errorCodes: turnstileCheck.errorCodes,
    });
    return jsonResponse(
      { error: 'Verification failed. Please complete the human check and try again.' },
      403
    );
  }

  const supabaseUrl = String(env.SUPABASE_URL || '').replace(/\/+$/, '');
  const secretKey = String(env.SUPABASE_SECRET_KEY || '').trim();
  if (!supabaseUrl || !secretKey) {
    logEvent('error', 'review_worker_misconfigured', {
      hasSupabaseUrl: Boolean(supabaseUrl),
      hasSecretKey: Boolean(secretKey),
    });
    return jsonResponse({ error: 'Review service is temporarily unavailable.' }, 503);
  }

  // New sb_secret_ keys are NOT JWTs: send only via apikey header.
  // Legacy JWT service_role keys also accept Authorization: Bearer.
  const headers = {
    apikey: secretKey,
    'Content-Type': 'application/json',
    'Content-Profile': 'jyos',
    Prefer: 'return=minimal',
  };
  if (!secretKey.startsWith('sb_secret_')) {
    headers.Authorization = `Bearer ${secretKey}`;
  }

  let dbRes;
  try {
    dbRes = await fetch(`${supabaseUrl}/rest/v1/reviews`, {
      method: 'POST',
      headers,
      signal: AbortSignal.timeout(10_000),
      body: JSON.stringify(validation.record),
    });
  } catch {
    logEvent('error', 'review_db_network_error');
    return jsonResponse({ error: 'Could not save your review right now. Please try again.' }, 502);
  }

  if (!dbRes.ok) {
    const errText = await dbRes.text().catch(() => '');
    logEvent('error', 'review_db_insert_failed', {
      status: dbRes.status,
      detail: errText.slice(0, 200),
    });
    if (dbRes.status === 400 || dbRes.status === 409) {
      return jsonResponse({ error: 'Please check your review details and try again.' }, 400);
    }
    return jsonResponse({ error: 'Could not save your review right now. Please try again.' }, 502);
  }

  logEvent('info', 'review_submitted', { productId: validation.record.product_id });
  return jsonResponse(
    { ok: true, message: 'Review submitted for approval.' },
    201
  );
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api/reviews') {
      return handleSubmitReview(request, env);
    }

    if (url.pathname.startsWith('/api/')) {
      return jsonResponse({ error: 'Not found.' }, 404);
    }

    return env.ASSETS.fetch(request);
  },
};
