import { createApp } from './app.js';
import { env } from './config/env.js';
import { closeDb } from './db/client.js';
const app = createApp();
const server = app.listen(env.PORT, () => {
    console.log(`LIOS Storefront Service listening on http://localhost:${env.PORT}`);
});
async function shutdown(signal) {
    console.log(`${signal} received. Shutting down...`);
    server.close(async () => {
        await closeDb();
        process.exit(0);
    });
}
process.on('SIGTERM', () => void shutdown('SIGTERM'));
process.on('SIGINT', () => void shutdown('SIGINT'));
