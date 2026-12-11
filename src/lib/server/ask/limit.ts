import { createHash } from 'node:crypto';
import { env } from '$env/dynamic/private';

import { redis } from './store';

const PER_MINUTE = 5;
const PER_DAY = 30;
// Free tier Groq dibatasi token per hari; plafon ini menjaga kuotanya tidak habis oleh banyak IP sekaligus.
const GLOBAL_PER_DAY = 150;

export type Limited = 'minute' | 'day' | 'busy';

// IPv6 dihitung per /64 karena satu pelanggan bisa memakai alamat berbeda tiap request.
function bucketOf(ip: string) {
	if (!ip.includes(':') || ip.includes('.')) return ip;
	const [head, tail = ''] = ip.split('::');
	const left = head ? head.split(':') : [];
	const right = tail ? tail.split(':') : [];
	const gap = ip.includes('::') ? Array(Math.max(0, 8 - left.length - right.length)).fill('0') : [];
	return [...left, ...gap, ...right].slice(0, 4).join(':');
}

// IP tidak disimpan mentah di Redis.
const hashIp = (ip: string) =>
	createHash('sha256').update(`${env.GROQ_API_KEY}:${bucketOf(ip)}`).digest('base64url').slice(0, 22);

const today = () => new Date().toISOString().slice(0, 10);

async function hit(key: string, ttl: number) {
	const [count] = await redis([
		['INCR', key],
		['EXPIRE', key, ttl, 'NX']
	]);
	return Number(count);
}

export async function limitVisitor(ip: string): Promise<Limited | null> {
	const id = hashIp(ip);
	const minute = Math.floor(Date.now() / 60_000);
	if ((await hit(`ask:m:${id}:${minute}`, 90)) > PER_MINUTE) return 'minute';
	if ((await hit(`ask:d:${id}:${today()}`, 90_000)) > PER_DAY) return 'day';
	return null;
}

/** Dipanggil tepat sebelum Groq, jadi jawaban dari cache dan request yang ditolak tidak memakan jatah. */
export async function limitGlobal(): Promise<Limited | null> {
	const cap = Number(env.ASK_DAILY_LIMIT) || GLOBAL_PER_DAY;
	return (await hit(`ask:all:${today()}`, 90_000)) > cap ? 'busy' : null;
}
