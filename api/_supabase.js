const SUPABASE_URL = process.env.SUPABASE_URL || 'https://yritadgaurvplltgubii.supabase.co';
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;

export async function supabaseRest(path, options = {}) {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error('Missing Supabase service role environment variables');
  }

  const baseUrl = String(SUPABASE_URL).replace(/\/+$/, '');
  const headers = new Headers(options.headers || {});
  headers.set('apikey', SUPABASE_SERVICE_ROLE_KEY);
  headers.set('Authorization', `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`);

  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${baseUrl}/rest/v1/${path}`, {
    ...options,
    headers
  });

  if (!response.ok) {
    const text = await response.text().catch(() => '');
    throw new Error(`Supabase REST error ${response.status}: ${text}`);
  }

  // PostgREST responde 201 con el cuerpo VACIO cuando se pide
  // `Prefer: return=minimal`, no 204. Llamar a .json() sobre un cuerpo vacio
  // lanza SyntaxError, asi que la insercion parecia fallar cuando en realidad
  // habia funcionado. Se lee como texto y solo se parsea si hay algo.
  if (response.status === 204) return null;

  const text = await response.text();
  if (!text) return null;

  try {
    return JSON.parse(text);
  } catch (error) {
    throw new Error(`Supabase REST devolvio una respuesta no JSON: ${text.slice(0, 200)}`);
  }
}

export function sendMethodNotAllowed(res, allowed) {
  res.setHeader('Allow', allowed);
  return res.status(405).json({ error: 'Method not allowed' });
}

const DISPOSABLE_DOMAINS = new Set([
  'mailinator.com','10minutemail.com','guerrillamail.com','tempmail.com',
  'temp-mail.org','throwawaymail.com','yopmail.com','trashmail.com',
  'getnada.com','sharklasers.com','maildrop.cc','mintemail.com'
]);

export function normalizeEmail(raw){
  const email = String(raw || '').trim().toLowerCase();
  const [local, domain] = email.split('@');
  if (!local || !domain) return { ok:false, reason:'invalid' };
  if (DISPOSABLE_DOMAINS.has(domain)) return { ok:false, reason:'disposable' };
  let cleanLocal = local.split('+')[0];
  if (domain === 'gmail.com' || domain === 'googlemail.com'){
    cleanLocal = cleanLocal.replace(/\./g, '');
  }
  return { ok:true, value:`${cleanLocal}@${domain}` };
}
