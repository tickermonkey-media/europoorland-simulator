/* Private Worker "contact-mail". It has no public address: only the website can call it.
   Bindings at Cloudflare: EMAIL (send_email), LIMIT (rate limit), TO (secret: the owner's address).
   The address must never be written in this repository. */
export default {
  async fetch(request, env) {
    try {
      const { name, email, message, ip } = await request.json();
      const { success } = await env.LIMIT.limit({ key: ip });
      if (!success) return new Response(null, { status: 429 });
      // No reply address on purpose: a quick "Reply" would show the owner's own address to the visitor
      await env.EMAIL.send({
        from: { email: 'contact@t-monkey.com', name: 'T-Monkey Media website' },
        to: env.TO,
        subject: 'Website message' + (name ? ' from ' + name : ''),
        text: `Name: ${name || 'not given'}\nEmail: ${email}\n\n${message}\n\n\nSent with the contact form on t-monkey.com.\nTo answer, write to the email above from an address that you are happy to show. The Reply button does not reach the visitor.`
      });
      return new Response(null, { status: 204 });
    } catch (e) {
      console.log('not sent', e && e.code); // the code only, never an address
      return new Response(null, { status: 502 });
    }
  }
};
