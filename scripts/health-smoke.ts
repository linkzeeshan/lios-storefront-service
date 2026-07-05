import { createApp } from '../src/app.js';

const app = createApp();

const server = app.listen(0, async () => {
    try {
        const address = server.address();
        const port = typeof address === 'object' && address ? address.port : 4040;
        const response = await fetch(`http://127.0.0.1:${port}/health`);
        console.log('STATUS:' + response.status);
        console.log('BODY:' + await response.text());
    } catch (error) {
        console.error(error);
        process.exit(1);
    } finally {
        server.close();
    }
});
