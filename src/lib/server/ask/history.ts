import { createHmac, timingSafeEqual } from 'node:crypto';
import { env } from '$env/dynamic/private';

export type Turn = { q: string; a: string };
export type SignedTurn = Turn & { sig: string };

export const MAX_TURNS = 3;

// Riwayat disimpan di browser, jadi tiap giliran ditandatangani: pengunjung tidak bisa mengarang "jawaban Fla".
function sign({ q, a }: Turn) {
	return createHmac('sha256', `ask-history:${env.GROQ_API_KEY}`)
		.update(JSON.stringify([q, a]))
		.digest('base64url');
}

export const signTurn = (turn: Turn): SignedTurn => ({ ...turn, sig: sign(turn) });

function isValid(t: unknown): t is SignedTurn {
	const turn = t as SignedTurn;
	if (typeof turn?.q !== 'string' || typeof turn.a !== 'string' || typeof turn.sig !== 'string') return false;
	const given = Buffer.from(turn.sig);
	const expected = Buffer.from(sign(turn));
	return given.length === expected.length && timingSafeEqual(given, expected);
}

/** Giliran yang tanda tangannya tidak cocok dibuang diam-diam. */
export function verifyHistory(input: unknown): Turn[] {
	if (!Array.isArray(input)) return [];
	return input
		.slice(-MAX_TURNS)
		.filter(isValid)
		.map(({ q, a }) => ({ q, a }));
}
