const BACKEND_ORIGIN = 'https://pizzia-portfolio-api-production.up.railway.app';

export async function onRequest(context) {
  const url = new URL(context.request.url);
  const targetUrl = `${BACKEND_ORIGIN}${url.pathname}${url.search}`;

  const headers = new Headers(context.request.headers);
  headers.delete('host');

  const init = {
    method: context.request.method,
    headers,
    redirect: 'follow',
  };

  if (context.request.method !== 'GET' && context.request.method !== 'HEAD') {
    init.body = context.request.body;
  }

  return fetch(targetUrl, init);
}
