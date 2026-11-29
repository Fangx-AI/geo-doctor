// One GET, redirect chain kept, body not executed.
// SPDX-License-Identifier: MIT

export const AUDIT_UA = 'Mozilla/5.0 (compatible; geo-doctor-audit/2.0; +https://github.com/Fangx-AI/geo-doctor)';

export async function request(url, { ua = AUDIT_UA, timeout = 15000, fetchImpl = globalThis.fetch } = {}) {
  const redirects = [];
  let current = url;
  for (let i = 0; i < 6; i++) {
    let res;
    try {
      res = await fetchImpl(current, {
        method: 'GET',
        redirect: 'manual',
        headers: {
          'user-agent': ua,
          accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        },
        signal: AbortSignal.timeout(timeout),
      });
    } catch (e) {
      return {
        ok: false,
        error: e.cause?.code || e.message || String(e),
        url: current,
        requestedUrl: url,
        redirects,
        ua,
        method: 'GET',
      };
    }
    const loc = res.headers.get('location');
    if (res.status >= 300 && res.status < 400 && loc && i < 5) {
      redirects.push({ url: current, status: res.status, location: loc });
      await res.body?.cancel?.();
      current = new URL(loc, current).href;
      continue;
    }
    let body = '';
    try { body = await res.text(); } catch (e) { body = ''; }
    // Lenovo's recorded homepage is about 1.6MB; the footer ICP and company
    // links sit past 1.5MB. Keep a cap so one response cannot grow without bound.
    if (body.length > 3_000_000) body = body.slice(0, 3_000_000);
    const headers = {};
    for (const [k, v] of res.headers.entries()) headers[k.toLowerCase()] = v;
    return {
      ok: true,
      status: res.status,
      url: current,
      requestedUrl: url,
      redirects,
      body,
      headers,
      ua,
      method: 'GET',
    };
  }
  return { ok: false, error: 'too many redirects', url: current, requestedUrl: url, redirects, ua, method: 'GET' };
}

export function evidenceRequest(res) {
  if (!res) return null;
  return {
    method: 'GET',
    url: res.requestedUrl || res.url,
    finalUrl: res.url,
    status: res.status ?? null,
    error: res.error || null,
    userAgent: res.ua,
    redirects: res.redirects || [],
  };
}
