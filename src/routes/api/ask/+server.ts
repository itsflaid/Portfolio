import { createHash } from 'node:crypto';
import { json } from '@sveltejs/kit';
import { env } from '$env/dynamic/private';

import { ASK_MAX_QUESTION, type AskReply } from '$lib/data/ask';
import { askGroq, GroqError, type ModelReply } from '$lib/server/ask/groq';
import { signTurn, verifyHistory } from '$lib/server/ask/history';
import { buildContext } from '$lib/server/ask/knowledge';
import { limitGlobal, limitVisitor, type Limited } from '$lib/server/ask/limit';
import { redis } from '$lib/server/ask/store';
import type { RequestHandler } from './$types';

export const prerender = false;
export const config = { maxDuration: 15 };

const MAX_BODY_BYTES = 8000;
const CACHE_TTL_S = 6 * 60 * 60;

const reply = (body: AskReply, status = 200) =>
	json(body, { status, headers: { 'Cache-Control': 'no-store' } });

const fail = (error: Extract<AskReply, { error: string }>['error'], status: number) => reply({ error }, status);

// Content-Length bisa dipalsukan atau tidak ada, jadi ukuran dihitung sambil membaca.
async function readBody(request: Request) {
	const reader = request.body?.getReader();
	if (!reader) return null;
	const chunks: Uint8Array[] = [];
	let size = 0;
	for (;;) {
		const { done, value } = await reader.read();
		if (done) break;
		size += value.byteLength;
		if (size > MAX_BODY_BYTES) {
			return null;
		}
		chunks.push(value);
	}
	try {
		return JSON.parse(Buffer.concat(chunks).toString('utf8'));
	} catch {
		return null;
	}
}

// Karakter kontrol dan zero-width biasa dipakai menyelundupkan instruksi tersembunyi.
const normalize = (text: string) =>
	text
		.normalize('NFKC')
		.replace(/[\p{Cc}\p{Cf}]+/gu, ' ')
		.replace(/\s+/g, ' ')
		.trim();

export const POST: RequestHandler = async ({ request, url, getClientAddress }) => {
	if (!env.GROQ_API_KEY || env.ASK_ENABLED === 'false') return fail('unavailable', 503);

	// Hanya menahan situs lain yang menumpang dari browser; skrip bisa memalsukannya, di situ rate limit yang bekerja.
	if (request.headers.get('origin') !== url.origin) return fail('invalid', 403);
	if (!request.headers.get('content-type')?.startsWith('application/json')) return fail('invalid', 415);

	const body = await readBody(request);
	const question = typeof body?.question === 'string' ? normalize(body.question) : '';
	if (!question || question.length > ASK_MAX_QUESTION) return fail('invalid', 400);

	const history = verifyHistory(body.history);
	const uiLang = body.lang === 'id' ? 'id' : 'en';

	let limited: Limited | null;
	try {
		limited = await limitVisitor(getClientAddress());
	} catch (err) {
		console.error('[ask] rate limit store:', (err as Error).message);
		return fail('unavailable', 503);
	}
	if (limited) return fail(limited, 429);

	const facts = buildContext(question, history.at(-1)?.q ?? '', uiLang);
	// Hanya pertanyaan pembuka yang di-cache; jawaban lanjutan bergantung pada riwayat masing-masing.
	const cacheKey = history.length
		? null
		: `ask:c:${createHash('sha256').update(`${env.GROQ_MODEL}\n${question.toLowerCase()}\n${facts}`).digest('base64url')}`;

	try {
		let result: ModelReply | null = null;
		if (cacheKey) {
			const [hit] = await redis([['GET', cacheKey]]);
			if (typeof hit === 'string') result = JSON.parse(hit);
		}

		if (!result) {
			const busy = await limitGlobal();
			if (busy) return fail(busy, 429);
			result = await askGroq(question, history, facts);
			if (cacheKey) await redis([['SET', cacheKey, JSON.stringify(result), 'EX', CACHE_TTL_S]]);
		}

		return reply({ ...result, turn: signTurn({ q: question, a: result.answer }) });
	} catch (err) {
		// Pertanyaan pengunjung sengaja tidak ikut dicatat.
		console.error('[ask]', err instanceof GroqError ? `Groq ${err.status}: ${err.message}` : (err as Error).message);
		if (err instanceof GroqError && err.status === 429) return fail('busy', 429);
		return fail('unavailable', 502);
	}
};
