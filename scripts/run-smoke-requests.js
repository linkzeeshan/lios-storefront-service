const fetch = globalThis.fetch || require('node-fetch');
const wait = ms => new Promise(r => setTimeout(r, ms));

async function tryFetch(path) {
  for (let i = 0; i < 15; i++) {
    try {
      const res = await fetch(path);
      const text = await res.text();
      return { status: res.status, body: text };
    } catch (e) {
      await wait(300);
    }
  }
  throw new Error('Failed to fetch ' + path);
}

(async () => {
  try {
    const host = 'http://127.0.0.1:4040';
    console.log('Checking /health...');
    const h = await tryFetch(host + '/health');
    console.log('HEALTH', h.status, h.body.slice(0, 300));

    console.log('Checking /api-docs...');
    const s = await tryFetch(host + '/api-docs/');
    console.log('SWAGGER_UI', s.status, s.body.slice(0, 300));
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();
