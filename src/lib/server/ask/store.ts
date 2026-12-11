import { dev } from '$app/environment';
import { env } from '$env/dynamic/private';

type Command = (string | number)[];

const TIMEOUT_MS = 2500;

// Nama KV_* dipakai integrasi Upstash dari Vercel Marketplace.
const url = () => env.UPSTASH_REDIS_REST_URL || env.KV_REST_API_URL;
const token = () => env.UPSTASH_REDIS_REST_TOKEN || env.KV_REST_API_TOKEN;

const memory = new Map<string, { value: string; expiresAt: number }>();

function runInMemory([name, key, ...args]: Command) {
	const k = String(key);
	let entry = memory.get(k);
	if (entry && entry.expiresAt <= Date.now()) {
		memory.delete(k);
		entry = undefined;
	}
	if (name === 'GET') return entry?.value ?? null;
	if (name === 'INCR') {
		const next = Number(entry?.value ?? 0) + 1;
		memory.set(k, { value: String(next), expiresAt: entry?.expiresAt ?? Infinity });
		return next;
	}
	if (name === 'EXPIRE') {
		if (entry && entry.expiresAt === Infinity) entry.expiresAt = Date.now() + Number(args[0]) * 1000;
		return 1;
	}
	if (name === 'SET') {
		memory.set(k, { value: String(args[0]), expiresAt: Date.now() + Number(args[2]) * 1000 });
		return 'OK';
	}
	throw new Error(`unsupported command ${name}`);
}

/**
 * Di production tanpa Upstash fungsi ini melempar error, sehingga endpoint menolak semua pertanyaan:
 * hitungan per instance di serverless terlalu mudah dilewati. Di `npm run dev` cukup pakai memori.
 */
export async function redis(commands: Command[]): Promise<unknown[]> {
	if (!url() || !token()) {
		if (!dev) throw new Error('UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN belum di-set');
		return commands.map(runInMemory);
	}

	const res = await fetch(`${url()}/pipeline`, {
		method: 'POST',
		headers: { Authorization: `Bearer ${token()}` },
		body: JSON.stringify(commands),
		signal: AbortSignal.timeout(TIMEOUT_MS)
	});
	if (!res.ok) throw new Error(`Upstash respond ${res.status}`);

	const results: { result?: unknown; error?: string }[] = await res.json();
	return results.map((r) => {
		if (r.error) throw new Error(`Upstash: ${r.error}`);
		return r.result;
	});
}
