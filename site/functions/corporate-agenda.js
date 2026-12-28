/* One link for the Corporate Agenda, https://t-monkey.com/corporate-agenda. It opens the Amazon store of the visitor's country.
   Countries and stores are in europoor-agenda.js. Japan has no page for this book, so it goes to amazon.com */
import { store } from './europoor-agenda.js';
const BOOK = 'B0HY1MKT3F', NOT_SOLD = ['co.jp'];
export const onRequest = ({ request }) => {
  const s = store(request.cf && request.cf.country);
  return new Response(null, { status: 302, headers: { Location: `https://www.amazon.${NOT_SOLD.includes(s) ? 'com' : s}/dp/${BOOK}`, 'Cache-Control': 'no-store' } });
};
