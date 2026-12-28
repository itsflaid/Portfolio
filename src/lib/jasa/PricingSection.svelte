<script lang="ts">
	import { flushSync, onMount } from 'svelte';
	import { planAnchor } from '$lib/data/jasa';
	import { paymentNotes, services } from '$lib/data/layanan';
	import ContactLink from './ContactLink.svelte';
	import { reveal } from './reveal';

	const tabLabels = ['Website', 'Dengan admin', 'Sistem'];

	// Hanya berpengaruh di layar sempit, di desktop ketiga paket selalu tampil.
	let active = $state(0);
	let sheet: HTMLDivElement;

	function showByHash(hash: string) {
		const i = services.findIndex((s) => `#${planAnchor(s.name)}` === hash);
		if (i >= 0) active = i;
	}

	// Panel tujuan harus sudah terlihat sebelum browser menggulir ke anchor-nya.
	function onAnchorClick(e: MouseEvent) {
		const link = (e.target as Element).closest('a[href^="#paket-"]');
		if (link) flushSync(() => showByHash(link.getAttribute('href') ?? ''));
	}

	function select(i: number) {
		flushSync(() => (active = i));
		const header = parseFloat(getComputedStyle(document.documentElement).fontSize) * 4.25;
		if (sheet.getBoundingClientRect().top < header) sheet.scrollIntoView();
	}

	onMount(() => showByHash(location.hash));
</script>

<svelte:window onclickcapture={onAnchorClick} onhashchange={() => showByHash(location.hash)} />

<section class="harga jz-section jz-wrap" id="harga" aria-labelledby="harga-title">
	<div class="jz-head" use:reveal>
		<h2 class="jz-title" id="harga-title">Harga jasa pembuatan website, jelas dari awal.</h2>
		<p class="jz-lede">
			Biaya mengikuti ruang lingkup. Setelah diskusi, kamu menerima estimasi tertulis sebelum
			pengerjaan dimulai.
		</p>
	</div>

	<div class="sheet" bind:this={sheet}>
		<div class="tabs" role="group" aria-label="Pilih paket">
			{#each services as s, i (s.name)}
				<button type="button" aria-pressed={active === i} onclick={() => select(i)}>
					<span>{tabLabels[i]}</span>
				</button>
			{/each}
		</div>

		<div class="plans">
			{#each services as plan, i (plan.name)}
				<article
					class="plan"
					class:plan--featured={i === 1}
					class:is-active={active === i}
					id={planAnchor(plan.name)}
				>
					<h3 class="plan__name">{plan.name}</h3>
					<p class="plan__for">{plan.for}</p>

					<div class="plan__buy">
						<p class="plan__price">
							<span>{plan.lead || 'Kisaran'}</span>
							<strong>{plan.amount}</strong>
						</p>
						<ContactLink tone={i === 1 ? 'light' : 'solid'} message={plan.message} />
					</div>

					<dl class="plan__specs">
						{#each plan.specs as [k, v]}
							<div>
								<dt>{k}</dt>
								<dd>{v}</dd>
							</div>
						{/each}
					</dl>

					<ul class="plan__items">
						{#each plan.items as item}
							<li>{item}</li>
						{/each}
					</ul>

					<p class="plan__shift">Harga bergeser menurut {plan.shifts.join(', ')}.</p>
				</article>
			{/each}
		</div>
	</div>

	<dl class="terms" use:reveal>
		{#each paymentNotes as [k, v]}
			<div>
				<dt>{k}</dt>
				<dd>{v}</dd>
			</div>
		{/each}
	</dl>
</section>

<style>
	.sheet {
		margin-top: clamp(2rem, 5vw, 4rem);
		scroll-margin-top: var(--jz-header);
	}
	.tabs {
		display: none;
	}
	.plans {
		display: grid;
		gap: 1rem;
	}
	.plan {
		display: grid;
		align-content: start;
		row-gap: 1.25rem;
		padding: clamp(1.4rem, 2.6vw, 2.25rem);
		border: 1px solid var(--jz-rule-strong);
		border-radius: var(--jz-radius-lg);
		background: var(--jz-surface);
	}
	.plan__name {
		font-size: clamp(1.6rem, 2.4vw, 1.9rem);
		line-height: 1.1;
	}
	.plan__for {
		color: var(--jz-muted);
	}
	.plan__buy {
		display: grid;
		gap: 0.9rem;
		align-content: end;
	}
	.plan__price {
		display: grid;
		line-height: 1.2;
	}
	.plan__price span {
		font-size: 0.875rem;
		color: var(--jz-muted);
	}
	.plan__price strong {
		color: var(--jz-ink);
		font-size: clamp(1.75rem, 2.7vw, 2.25rem);
		letter-spacing: -0.045em;
	}
	.plan__specs {
		display: grid;
		align-content: start;
		border-block: 1px solid var(--jz-rule);
	}
	.plan__specs div {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
		padding-block: 0.65rem;
		font-size: 0.9rem;
		line-height: 1.4;
	}
	.plan__specs div + div {
		border-top: 1px solid var(--jz-rule);
	}
	.plan__specs dt {
		color: var(--jz-muted);
	}
	.plan__specs dd {
		text-align: right;
		font-weight: 500;
	}
	.plan__items {
		display: grid;
		align-content: start;
		gap: 0.75rem;
	}
	.plan__items li {
		position: relative;
		padding-left: 1.25rem;
		line-height: 1.5;
	}
	.plan__items li::before {
		content: '';
		position: absolute;
		left: 0;
		top: 0.55em;
		width: 0.4rem;
		height: 0.4rem;
		background: currentColor;
	}
	.plan__shift {
		font-size: 0.875rem;
		line-height: 1.5;
		color: var(--jz-muted);
	}

	.plan--featured {
		border-color: var(--jz-night);
		background: var(--jz-night);
		color: var(--jz-night-text);
	}
	.plan--featured .plan__name,
	.plan--featured .plan__price strong {
		color: #fff;
	}
	.plan--featured .plan__for,
	.plan--featured .plan__price span,
	.plan--featured .plan__specs dt,
	.plan--featured .plan__shift {
		color: var(--jz-night-muted);
	}
	.plan--featured .plan__specs,
	.plan--featured .plan__specs div + div {
		border-color: var(--jz-night-rule);
	}

	/* Subgrid menjaga harga, spesifikasi, dan daftar sejajar antar kolom. */
	@media (min-width: 64rem) {
		.plans {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.plan {
			grid-row: span 6;
			grid-template-rows: subgrid;
		}
	}

	@media (max-width: 63.999rem) {
		.sheet {
			max-width: 36rem;
			margin-inline: auto;
		}
		:global(.jz--js) .tabs {
			position: sticky;
			top: var(--jz-header);
			z-index: 5;
			display: grid;
			grid-template-columns: repeat(3, minmax(0, 1fr));
			gap: 0.25rem;
			margin-bottom: 0.75rem;
			padding: 0.3rem;
			border: 1px solid var(--jz-rule-strong);
			border-radius: 999px;
			background: var(--jz-surface);
			box-shadow: var(--jz-shadow);
		}
		.tabs button {
			min-height: 2.75rem;
			padding: 0 0.25rem;
			border: 0;
			border-radius: 999px;
			background: transparent;
			color: var(--jz-ink);
			font: 500 0.875rem var(--jz-sans);
			cursor: pointer;
		}
		.tabs button[aria-pressed='true'] {
			background: var(--jz-ink);
			color: #fff;
		}
		:global(.jz--js) .plan:not(.is-active) {
			display: none;
		}
		.plan {
			scroll-margin-top: 4.5rem;
		}
	}

	.terms {
		display: grid;
		margin-top: clamp(2rem, 4vw, 3rem);
		border-top: 2px solid var(--jz-ink);
	}
	.terms div {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
		padding-block: 0.8rem;
		border-bottom: 1px solid var(--jz-rule);
		line-height: 1.4;
	}
	.terms dt {
		color: var(--jz-muted);
	}
	.terms dd {
		color: var(--jz-ink);
		font-weight: 500;
		text-align: right;
	}
	@media (min-width: 64rem) {
		.terms {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			column-gap: 1rem;
		}
		.terms div {
			flex-direction: column;
			gap: 0.15rem;
			border: 0;
		}
		.terms dd {
			text-align: left;
		}
	}
</style>
