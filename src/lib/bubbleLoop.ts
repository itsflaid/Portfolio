import { gsap } from 'gsap';

type Options = {
	lines: string[];
	/** Lama tiap gelembung terlihat, termasuk animasi masuk dan keluar. */
	showMs?: number;
	/** Jeda gelembung hilang sebelum gelembung berikutnya muncul. */
	gapMs?: number;
};

const IN = 0.3;
const OUT = 0.25;

// Gelembung bergantian: tiap baris tampil showMs, lalu hilang gapMs, lalu baris berikutnya; urutan berulang.
// Timeline dikembalikan dalam keadaan paused supaya pemanggil yang menentukan kapan mulai dan berhenti.
export function bubbleLoop(bubble: HTMLElement, { lines, showMs = 3000, gapMs = 3000 }: Options) {
	const hold = Math.max(0, showMs / 1000 - IN - OUT);
	const tl = gsap.timeline({ paused: true, repeat: -1 });
	for (const line of lines) {
		tl.call(() => {
			bubble.textContent = line;
		})
			.fromTo(
				bubble,
				{ autoAlpha: 0, y: 8, scale: 0.8 },
				{ autoAlpha: 1, y: 0, scale: 1, duration: IN, ease: 'back.out(3)' }
			)
			.to(bubble, { autoAlpha: 0, duration: OUT, ease: 'power1.in' }, `+=${hold}`)
			.to({}, { duration: gapMs / 1000 });
	}
	return tl;
}
