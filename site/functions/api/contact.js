/* The contact form of the website. It checks the message and hands it to a private Worker (contact-mail),
   which sends the email. The owner's address is a secret of that Worker: never write it in this repository. */
const line = (v, n) => String(v || '').replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, ' ').trim().slice(0, n);
const MAIL = /^[^\s@<>(),;:"\\[\]]{1,64}@[a-z0-9.-]{1,180}\.[a-z]{2,24}$/i;

export async function onRequestPost({ request, env }) {
  const plain = !(request.headers.get('Accept') || '').includes('application/json'); // browsers without scripts
  const say = (status, error) => plain
    ? new Response(status === 200 ? 'Thank you. Your message was sent.' : 'Your message was not sent. Please go back and try again.', { status, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } })
    : Response.json(error ? { error } : { ok: true }, { status, headers: { 'Cache-Control': 'no-store' } });

  if (request.headers.get('Origin') !== new URL(request.url).origin) return say(403, 'origin');
  if (Number(request.headers.get('Content-Length') || 0) > 40000) return say(413, 'long');
  let form;
  try { form = await request.formData(); } catch (e) { return say(400, 'form'); }
  if (form.get('website')) return say(200); // a hidden box that only robots fill in

  const name = line(form.get('name'), 80), email = line(form.get('email'), 254);
  const message = String(form.get('message') || '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '').trim();
  if (!MAIL.test(email)) return say(400, 'email');
  if (!message) return say(400, 'message');
  if (message.length > 4000) return say(400, 'long');

  try {
    const r = await env.CONTACT_MAIL.fetch('https://contact-mail/', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, message, ip: request.headers.get('CF-Connecting-IP') || 'none' })
    });
    if (r.status === 429) return say(429, 'wait');
    return r.ok ? say(200) : say(502, 'send');
  } catch (e) { return say(502, 'send'); } // never pass on any detail of the error
}
