import 'dotenv/config';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pool, closeDb } from './client.js';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const migrationsDir = path.resolve(__dirname, '../../migrations');
async function main() {
    await pool.query('CREATE SCHEMA IF NOT EXISTS storefront');
    await pool.query(`
    CREATE TABLE IF NOT EXISTS storefront.schema_migrations (
      id text PRIMARY KEY,
      applied_at timestamptz NOT NULL DEFAULT now()
    )
  `);
    const files = (await fs.readdir(migrationsDir)).filter(f => f.endsWith('.sql')).sort();
    for (const file of files) {
        const applied = await pool.query('SELECT 1 FROM storefront.schema_migrations WHERE id = $1', [file]);
        if (applied.rowCount) {
            console.log(`Skipping already applied migration ${file}`);
            continue;
        }
        const sql = await fs.readFile(path.join(migrationsDir, file), 'utf8');
        const client = await pool.connect();
        try {
            await client.query('BEGIN');
            await client.query(sql);
            await client.query('INSERT INTO storefront.schema_migrations(id) VALUES($1)', [file]);
            await client.query('COMMIT');
            console.log(`Applied migration ${file}`);
        }
        catch (error) {
            await client.query('ROLLBACK');
            throw error;
        }
        finally {
            client.release();
        }
    }
    console.log('Storefront migrations completed.');
}
main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
}).finally(async () => closeDb());
