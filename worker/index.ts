// Cloudflare Worker: serves the static site from ./dist, sends every other
// host (www, the old ringabell.co.il) to the canonical one with a 301, and
// handles the contact form at /api/contact. The form is emailed with Cloudflare Email
// Routing. The recipient lives in the CONTACT_TO secret, set in the
// Cloudflare dashboard only; it must never appear in this repo.

import { EmailMessage } from 'cloudflare:email';
import { parse } from 'yaml';
// The topics come from the same file the form is built from (one source of
// truth). Wrangler imports .yaml files as text; see "rules" in wrangler.jsonc.
import microcopy from '../src/content/microcopy.yaml';

const TOPICS: readonly string[] = parse(microcopy).form.topics;

interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
  EMAIL: { send(message: EmailMessage): Promise<void> };
  CONTACT_TO: string;
  CONTACT_FROM: string;
}

const CANONICAL_HOST = 'byrachelbell.com';
const LIMITS = { name: 200, email: 320, topic: 100, message: 5000 } as const;
type Field = keyof typeof LIMITS;

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    // Local dev and *.workers.dev previews are served as they are.
    const isPreview = url.hostname === 'localhost' || url.hostname.endsWith('.workers.dev');
    if (!isPreview && url.hostname !== CANONICAL_HOST) {
      return Response.redirect(`https://${CANONICAL_HOST}${url.pathname}${url.search}`, 301);
    }
    if (url.pathname === '/api/contact' || url.pathname === '/api/contact/') {
      return handleContact(request, env, url);
    }
    return env.ASSETS.fetch(request);
  },
};

async function handleContact(request: Request, env: Env, url: URL): Promise<Response> {
  if (request.method !== 'POST') return new Response('Method not allowed', { status: 405, headers: { Allow: 'POST' } });

  // A plain HTML post (no JavaScript) lands on /thanks/; a fetch gets JSON.
  const wantsJson = (request.headers.get('Accept') ?? '').includes('application/json');
  const done = () =>
    wantsJson ? Response.json({ ok: true }) : Response.redirect(new URL('/thanks/', url).href, 303);
  const fail = (status: number, error: string) => Response.json({ ok: false, error }, { status });

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return fail(400, 'bad-request');
  }

  // Honeypot: real people never fill this field. Pretend it worked.
  if (String(form.get('bot-field') ?? '').trim() !== '') return done();

  const fields = {} as Record<Field, string>;
  for (const key of Object.keys(LIMITS) as Field[]) {
    const value = String(form.get(key) ?? '').trim();
    if (value.length > LIMITS[key]) return fail(400, 'too-long');
    fields[key] = value;
  }
  // Same pattern as src/scripts/form.ts, so the page catches it first.
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) return fail(400, 'invalid-email');
  if (!fields.name) return fail(400, 'invalid');
  // Bots post straight to this endpoint with no topic. Every real submission
  // has one, because the select has no empty option. No fake success here:
  // the page shows its error message.
  if (!TOPICS.includes(fields.topic)) return fail(400, 'invalid-topic');
  if (!env.CONTACT_TO || !env.CONTACT_FROM) return fail(500, 'not-configured');

  const text = [
    `Name: ${fields.name}`,
    `Email: ${fields.email}`,
    `Topic: ${fields.topic}`,
    '',
    fields.message || '(no message)',
    '',
    `Sent from the contact form on ${url.hostname}`,
  ].join('\n');

  const raw = mime({
    from: `Website form <${env.CONTACT_FROM}>`,
    to: env.CONTACT_TO,
    replyTo: fields.email,
    subject: `New message from ${fields.name} · ${fields.topic}`,
    domain: env.CONTACT_FROM.split('@')[1] ?? url.hostname,
    text,
  });

  try {
    await env.EMAIL.send(new EmailMessage(env.CONTACT_FROM, env.CONTACT_TO, raw));
  } catch (error) {
    console.error('Contact email failed', error);
    return fail(502, 'send-failed');
  }
  return done();
}

// A minimal UTF-8 plain-text MIME message. Header values are stripped of line
// breaks so a visitor cannot inject headers.
function mime(m: { from: string; to: string; replyTo: string; subject: string; domain: string; text: string }) {
  const clean = (value: string) => value.replace(/[\r\n]+/g, ' ');
  const b64 = (value: string) => {
    const bytes = new TextEncoder().encode(value);
    let binary = '';
    for (const byte of bytes) binary += String.fromCharCode(byte);
    return btoa(binary);
  };
  const body = b64(m.text).replace(/.{76}/g, '$&\r\n');
  return [
    `From: ${clean(m.from)}`,
    `To: ${clean(m.to)}`,
    `Reply-To: ${clean(m.replyTo)}`,
    `Subject: =?UTF-8?B?${b64(clean(m.subject))}?=`,
    `Date: ${new Date().toUTCString()}`,
    `Message-ID: <${crypto.randomUUID()}@${clean(m.domain)}>`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    body,
  ].join('\r\n');
}
