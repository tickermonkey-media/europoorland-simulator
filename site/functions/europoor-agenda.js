/* One link for the Europoor Agenda. It opens the German Amazon store for everybody (the owner's choice, 27 December 2026).
   https://t-monkey.com/europoor-agenda             paperback
   https://t-monkey.com/europoor-agenda?hardcover   hardcover, not promoted
   To send each visitor to the store of their own country again, take this file from commit 845aa0a. */
const STORE = 'https://www.amazon.de/dp/', PAPERBACK = 'B0HXY7CBBY', HARDCOVER = 'B0HXY8MC23';
export const onRequest = ({ request }) => new Response(null, { status: 302, headers: { Location: STORE + (new URL(request.url).searchParams.has('hardcover') ? HARDCOVER : PAPERBACK), 'Cache-Control': 'no-store' } });
