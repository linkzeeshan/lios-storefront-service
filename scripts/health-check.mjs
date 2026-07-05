const url = process.env.HEALTH_URL || 'http://localhost:4040/health';
const res = await fetch(url);
if (!res.ok) throw new Error(`Health check failed: ${res.status}`);
console.log(await res.json());
