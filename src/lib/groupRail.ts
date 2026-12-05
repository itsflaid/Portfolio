import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

type Range = (rect: DOMRect, vh: number) => { enter: number; leave: number };

/** Geser rail dari tepinya, lalu kembalikan ke tepi yang sama. Posisinya murni mengikuti scroll. */
export function slideRail(host: HTMLElement, rail: HTMLElement, fromRight: boolean, range: Range) {
	const clamp = gsap.utils.clamp(0, 1);
	const away = fromRight ? 100 : -100;
	const update = () => {
		const { enter, leave } = range(host.getBoundingClientRect(), window.innerHeight);
		const out = clamp(leave);
		gsap.set(rail, { xPercent: away * (out > 0 ? out : 1 - clamp(enter)) });
	};
	ScrollTrigger.create({ start: 0, end: 'max', onUpdate: update, onRefresh: update });
	update();
}
