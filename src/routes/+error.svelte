<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import Grain from '$lib/components/layout/Grain.svelte';
	import Maskot from '$lib/components/Maskot.svelte';

	const is404 = $derived(page.status === 404);
	const title = $derived(is404 ? 'Halaman ini tidak ada.' : 'Ada yang rusak di sisi kami.');
	const words = $derived(title.split(' '));

	let root: HTMLElement;

	function reload() {
		window.location.reload();
	}

	onMount(() => {
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

		let ctx: { revert(): void } | undefined;
		let cancelled = false;

		import('gsap').then(({ gsap }) => {
			if (cancelled) return;
			ctx = gsap.context(() => {
				gsap
					.timeline()
					.fromTo(
						'.nf__num',
						{ opacity: 0, y: 40, scale: 0.94 },
						{ opacity: 1, y: 0, scale: 1, duration: 1, ease: 'power3.out' }
					)
					.fromTo(
						'.nf__word',
						{ opacity: 0, y: 14, filter: 'blur(10px)' },
						{ opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.7, stagger: 0.07, ease: 'power2.out' },
						0.3
					)
					.fromTo(
						'.nf__fade',
						{ opacity: 0, y: 12 },
						{ opacity: 1, y: 0, duration: 0.6, stagger: 0.1, ease: 'power2.out' },
						0.65
					);
			}, root);
		});

		return () => {
			cancelled = true;
			ctx?.revert();
		};
	});
</script>

<svelte:head>
	<title>{is404 ? '404 — Halaman tidak ditemukan' : `${page.status} — Terjadi kesalahan`} | Flaid</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<Grain />

<div class="nf" bind:this={root} lang="id">
	<header class="nf__bar">
		<a class="nf__brand" href="/" aria-label="FLAID, ke beranda">
			<img class="nf__logo" src="/logo/logo-nav.png" alt="" draggable="false" />
			<span class="nf__mark">FLAID</span>
		</a>
	</header>

	<main class="nf__main">
		<div class="nf__stage" class:nf__stage--plain={!is404}>
			<span class="nf__num" aria-hidden="true">{page.status}</span>
			{#if is404}
				<div class="nf__maskot">
					<Maskot ambientLines={['lho, ini di mana?', 'kayaknya kamu salah alamat deh']} />
				</div>
			{/if}
		</div>

		<h1 class="nf__title">
			{#each words as word}<span class="nf__word">{word}</span>{' '}{/each}
		</h1>

		<p class="nf__text nf__fade">
			{#if is404}
				<code>{page.url.pathname}</code> tidak ada di flaid.my.id. Mungkin salah ketik, atau halamannya
				sudah dipindah.
			{:else}
				Coba muat ulang sebentar lagi. Kalau masih sama, balik dulu ke beranda.
			{/if}
		</p>

		<div class="nf__cta nf__fade">
			<a class="nf__button" href="/">Kembali ke beranda</a>
			{#if is404}
				<a class="nf__link" href="/projects">Lihat proyek</a>
			{:else}
				<button class="nf__link" type="button" onclick={reload}>Muat ulang</button>
			{/if}
		</div>
	</main>
</div>

<style>
	.nf {
		position: relative;
		display: flex;
		flex-direction: column;
		min-height: 100vh;
		min-height: 100svh;
		overflow: hidden;
		background: var(--white);
		color: var(--black);
	}
	.nf__bar {
		padding: clamp(1.25rem, 3vw, 2.5rem) clamp(1.5rem, 5vw, 4rem);
	}
	.nf__brand {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
	}
	.nf__logo {
		display: block;
		height: clamp(1.7rem, 2.2vw, 2.3rem);
		width: auto;
		user-select: none;
		/* logo-nav.png putih, dipakai Nav dengan mix-blend-mode; di sini bg-nya terang. */
		filter: invert(1);
	}
	.nf__mark {
		font-family: var(--ff-display);
		letter-spacing: 0.02em;
		font-size: clamp(1.15rem, 1.8vw, 1.6rem);
		line-height: 1;
	}

	.nf__main {
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: 0 1.25rem clamp(2rem, 7vh, 4.5rem);
		text-align: center;
	}

	.nf__stage {
		--maskot-size: clamp(11rem, min(36vw, 38svh), 21rem);
		position: relative;
		width: 100%;
		height: var(--maskot-size);
		margin-top: clamp(3rem, 8svh, 5rem);
	}
	.nf__stage--plain {
		height: calc(var(--maskot-size) * 0.8);
		margin-top: 0;
	}
	.nf__num {
		position: absolute;
		left: 50%;
		bottom: 0;
		translate: -50% 0;
		font-family: var(--ff-body);
		font-weight: 800;
		font-size: min(calc(var(--maskot-size) * 1.22), 44vw);
		line-height: 0.74;
		letter-spacing: -0.06em;
		color: #d5d5d0;
		white-space: nowrap;
		user-select: none;
	}
	.nf__maskot {
		position: absolute;
		left: 50%;
		bottom: 0;
		translate: -50% 0;
	}

	.nf__title {
		margin: clamp(1.25rem, 3.5svh, 2.25rem) 0 0;
		padding: 0 0.5rem;
		font-family: var(--ff-body);
		font-weight: 500;
		font-size: clamp(2.2rem, min(5.2vw, 8svh), 4rem);
		line-height: 1.04;
		letter-spacing: -0.035em;
	}
	.nf__word {
		display: inline-block;
	}
	.nf__text {
		max-width: 29rem;
		margin: 1rem 0 0;
		font-size: clamp(0.95rem, 1.2vw, 1.05rem);
		line-height: 1.6;
		color: var(--ink-soft);
	}
	.nf__text code {
		padding: 0.1em 0.4em;
		border-radius: 4px;
		background: rgba(10, 10, 10, 0.07);
		font-family: var(--ff-mono);
		font-size: 0.86em;
		color: var(--black);
		overflow-wrap: anywhere;
	}
	.nf__cta {
		display: flex;
		align-items: center;
		gap: 1.5rem;
		margin-top: 1.6rem;
	}
	.nf__button,
	.nf__link {
		font-family: var(--ff-body);
		font-size: 0.92rem;
		font-weight: 600;
		cursor: pointer;
	}
	.nf__button {
		padding: 0.8rem 1.35rem;
		border-radius: 99px;
		background: var(--black);
		color: var(--fg-dark);
	}
	.nf__link {
		padding: 0;
		border: 0;
		background: none;
		color: var(--black);
		text-decoration: underline;
		text-underline-offset: 4px;
		text-decoration-thickness: 1px;
	}

	@media (max-width: 640px) {
		.nf__stage {
			--maskot-size: clamp(13rem, 64vw, 17rem);
		}
	}
	@media (max-height: 640px) {
		.nf__stage {
			margin-top: 2.5rem;
		}
	}

	/* Disembunyikan sebelum hydrate supaya tidak berkedip sebelum intro jalan. */
	@media (scripting: enabled) and (prefers-reduced-motion: no-preference) {
		.nf__num,
		.nf__word,
		.nf__fade {
			opacity: 0;
		}
	}
</style>
