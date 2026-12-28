<script lang="ts">
	let { kind }: { kind: number } = $props();

	const orders = [
		['Rina', 'Selesai'],
		['Budi', 'Diproses'],
		['Sari', 'Baru']
	];
</script>

<!-- Ilustrasi saja, datanya rekaan: disembunyikan dari screen reader. -->
<div class="stage" aria-hidden="true">
	{#if kind === 0}
		<div class="paper phone">
			<b>Toko Usahamu</b>
			<span class="photo"></span>
			<i style:width="90%"></i>
			<i style:width="62%"></i>
			<span class="btn">Chat WhatsApp</span>
		</div>
	{:else if kind === 1}
		<div class="paper">
			<b>Ubah produk</b>
			<span class="field">Es kopi susu</span>
			<span class="field field--price"><s>15.000</s> <strong>18.000</strong></span>
			<span class="btn">Simpan</span>
		</div>
	{:else}
		<div class="paper">
			<b>Pesanan hari ini</b>
			{#each orders as [name, status]}
				<span class="row">
					{name}
					<em class:done={status === 'Selesai'}>{status}</em>
				</span>
			{/each}
		</div>
	{/if}
</div>

<style>
	.stage {
		display: grid;
		place-items: center;
		min-height: 12rem;
		padding: 1.5rem;
		overflow: hidden;
		border-radius: var(--jz-radius-lg);
		background: var(--jz-wash);
		font-size: 0.875rem;
		line-height: 1.3;
		user-select: none;
	}
	.paper {
		display: grid;
		gap: 0.55rem;
		width: min(100%, 16.5rem);
		padding: 1.1rem;
		border: 1px solid var(--jz-rule-strong);
		border-radius: var(--jz-radius);
		background: var(--jz-surface);
		box-shadow: var(--jz-shadow);
		color: var(--jz-ink);
	}
	.phone {
		width: min(100%, 12rem);
		margin-bottom: -2.6rem;
		padding-bottom: 1.4rem;
		border: 0.35rem solid var(--jz-ink);
		border-radius: 1.75rem;
	}
	.photo {
		height: 4.5rem;
		border-radius: 0.6rem;
		background: var(--jz-taupe);
	}
	i {
		height: 0.4rem;
		border-radius: 1rem;
		background: var(--jz-rule);
	}
	.btn {
		padding: 0.55rem;
		border-radius: 999px;
		background: var(--jz-ink);
		color: #fff;
		text-align: center;
		font-weight: 500;
	}
	.field {
		padding: 0.55rem 0.75rem;
		border: 1px solid var(--jz-rule);
		border-radius: 0.6rem;
	}
	.field--price {
		border-color: var(--jz-ink);
	}
	s {
		margin-right: 0.5rem;
		color: var(--jz-muted);
	}
	.row {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding-top: 0.55rem;
		border-top: 1px solid var(--jz-rule);
	}
	em {
		padding: 0.15rem 0.55rem;
		border: 1px solid var(--jz-rule-strong);
		border-radius: 999px;
		font-size: 0.75rem;
		font-style: normal;
	}
	em.done {
		border-color: var(--jz-olive);
		background: var(--jz-olive);
		color: #fff;
	}
</style>
