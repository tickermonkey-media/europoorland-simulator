/* One link for the Europoor Agenda. It opens the Amazon store of the visitor's country.
   https://t-monkey.com/europoor-agenda             paperback
   https://t-monkey.com/europoor-agenda?hardcover   hardcover */
const PAPERBACK = 'B0HXY7CBBY', HARDCOVER = 'B0HXY8MC23';
const STORES = {
  'co.uk': 'GB GG JE IM', de: 'DE AT CH LI LU DK NO FI IS CZ SK HU SI HR RO BG GR CY EE LV LT', fr: 'FR MC', es: 'ES PT AD', it: 'IT SM VA MT',
  nl: 'NL', ie: 'IE', 'com.be': 'BE', pl: 'PL', se: 'SE', ca: 'CA', 'co.jp': 'JP'
};
const NO_HARDCOVER = ['co.jp']; // sold there only as a paperback
export function store(country, hard) {
  const s = Object.keys(STORES).find(k => STORES[k].split(' ').includes(country)) || 'com';
  return hard && NO_HARDCOVER.includes(s) ? 'com' : s;
}
export const onRequest = ({ request }) => {
  const hard = new URL(request.url).searchParams.has('hardcover');
  return new Response(null, { status: 302, headers: { Location: `https://www.amazon.${store(request.cf && request.cf.country, hard)}/dp/${hard ? HARDCOVER : PAPERBACK}`, 'Cache-Control': 'no-store' } });
};
