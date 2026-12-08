// Safari dan semua browser iOS memutar WebM tanpa alpha (latarnya jadi hitam), jadi di sana,
// juga saat reduce motion, pemanggil tetap memakai gambar diam.
export function canUseAlphaVideo() {
	return (
		!window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
		!navigator.vendor.includes('Apple') &&
		document.createElement('video').canPlayType('video/webm; codecs="vp9"') !== ''
	);
}
