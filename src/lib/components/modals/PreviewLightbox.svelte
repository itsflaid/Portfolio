<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { gsap } from 'gsap';
	import { registerPreviewLightbox, onPreviewLightboxClose } from '$lib/previewLightbox';
	import { stopLenis, startLenis } from '$lib/scroll';
	import type { Project } from '$lib/data/project';

	let open = false;
	let mounted = false;
	let project: Project | null = null;
	let reduceMotion = false;

	let backdropEl: HTMLElement;
	let stageEl: HTMLElement;
	let closeEl: HTMLButtonElement;
	let videoEl: HTMLVideoElement | null = null;
	let lastFocus: HTMLElement | null = null;

	// Jangan pakai body overflow:hidden — itu mematikan position:sticky sehingga
	// rail hitam di samping ikut hilang. Cukup hentikan Lenis + input scroll native.
	const preventScroll = (e: Event) => {
		if (e.cancelable) e.preventDefault();
	};

	function lockScroll() {
		stopLenis();
		// Lenis menambahkan class `lenis-stopped` yang bikin html overflow:clip,
		// dan itu mematikan position:sticky pada rail. Scroll tetap terkunci oleh
		// isStopped milik Lenis + listener wheel/touch di bawah.
		const root = document.documentElement;
		root.classList.remove('lenis-stopped');
		root.style.removeProperty('overflow');
		window.addEventListener('wheel', preventScroll, { passive: false });
		window.addEventListener('touchmove', preventScroll, { passive: false });
	}

	function unlockScroll() {
		window.removeEventListener('wheel', preventScroll);
		window.removeEventListener('touchmove', preventScroll);
		startLenis();
	}

	export async function show(p: Project) {
		project = p;
		lastFocus = document.activeElement as HTMLElement | null;
		open = true;
		mounted = true;
		lockScroll();

		await tick();
		closeEl?.focus();
		videoEl?.play().catch(() => {});

		if (reduceMotion) {
			gsap.set([backdropEl, stageEl], { opacity: 1 });
			gsap.set(stageEl, { scale: 1 });
			return;
		}

		gsap.fromTo(backdropEl, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: 'power1.out' });
		gsap.fromTo(
			stageEl,
			{ opacity: 0, scale: 0.98 },
			{ opacity: 1, scale: 1, duration: 0.4, ease: 'power2.out', delay: 0.05 }
		);
	}

	function close() {
		if (!mounted) return;
		videoEl?.pause();

		if (reduceMotion) {
			finish();
			return;
		}

		gsap.to(stageEl, { opacity: 0, scale: 0.98, duration: 0.2, ease: 'power1.in' });
		gsap.to(backdropEl, { opacity: 0, duration: 0.22, ease: 'power1.in', onComplete: finish });
	}

	function finish() {
		open = false;
		mounted = false;
		project = null;
		unlockScroll();
		onPreviewLightboxClose();
		lastFocus?.focus({ preventScroll: true });
		lastFocus = null;
	}

	function onKey(e: KeyboardEvent) {
		if (e.key === 'Escape' && open) close();
	}

	onMount(() => {
		reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		registerPreviewLightbox(show);
		window.addEventListener('keydown', onKey);
		return () => {
			window.removeEventListener('keydown', onKey);
			window.removeEventListener('wheel', preventScroll);
			window.removeEventListener('touchmove', preventScroll);
		};
	});
</script>

{#if mounted && project}
	<div class="pv-modal">
		<button
			class="pv-modal__backdrop"
			bind:this={backdropEl}
			onclick={close}
			aria-label="Close preview"
			tabindex="-1"
		></button>

		<div
			class="pv-modal__stage"
			bind:this={stageEl}
			role="dialog"
			aria-modal="true"
			aria-label="{project.title} preview"
		>
			{#if project.video}
				<video
					class="pv-modal__video"
					bind:this={videoEl}
					controls
					autoplay
					muted
					loop
					playsinline
					preload="metadata"
				>
					<source src="{project.video}.webm" type="video/webm" />
					<source src="{project.video}.mp4" type="video/mp4" />
				</video>
			{:else}
				<img
					class="pv-modal__img"
					src={project.thumb}
					alt="{project.title} preview"
					decoding="async"
				/>
			{/if}

			<button class="pv-modal__close" bind:this={closeEl} onclick={close} aria-label="Close">
				<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
			</button>
		</div>
	</div>
{/if}

<style>
	.pv-modal {
		--pv-gap: clamp(1rem, 3.5vw, 2.5rem);
		position: fixed;
		inset: 0;
		z-index: 90;
	}
	.pv-modal__backdrop {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		border: 0;
		margin: 0;
		padding: 0;
		background: rgba(10, 10, 10, 0.5);
		opacity: 0;
		cursor: zoom-out;
	}
	.pv-modal__stage {
		position: absolute;
		inset: var(--pv-gap);
		display: flex;
		align-items: center;
		justify-content: center;
		overflow: hidden;
		pointer-events: none;
		opacity: 0;
	}
	/* Ukuran asli foto dipertahankan: tidak dipotong, tidak dipaksa 4:3.
	   Kalau tidak muat, gambar menyusut otomatis dan tetap di tengah. */
	.pv-modal__img,
	.pv-modal__video {
		display: block;
		flex: 0 1 auto;
		pointer-events: auto;
		width: auto;
		height: auto;
		max-width: calc(100vw - var(--pv-gap) - var(--pv-gap));
		max-height: calc(100svh - var(--pv-gap) - var(--pv-gap));
		margin: auto;
		object-fit: contain;
		background: #000;
		box-shadow: 0 24px 64px rgba(0, 0, 0, 0.45);
	}
	.pv-modal__close {
		position: absolute;
		top: 0;
		right: 0;
		z-index: 2;
		display: grid;
		place-items: center;
		width: 2.25rem;
		height: 2.25rem;
		padding: 0;
		border: 1px solid rgba(241, 241, 239, 0.24);
		border-radius: 999px;
		background: rgba(10, 10, 10, 0.55);
		color: var(--white);
		cursor: pointer;
		pointer-events: auto;
		transition: background 0.2s ease, border-color 0.2s ease;
	}
	.pv-modal__close:hover {
		background: rgba(10, 10, 10, 0.8);
		border-color: rgba(241, 241, 239, 0.45);
	}
	.pv-modal__close svg {
		width: 15px;
		height: 15px;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.6;
		stroke-linecap: round;
	}
</style>
