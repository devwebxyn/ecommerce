
<script lang="ts">
	export let data: any;
</script>

<h1 class="text-2xl font-bold mb-4">Dashboard</h1>
<p class="text-slate-600 mb-6">Selamat datang di Virello Admin.</p>

<h2 class="text-xl font-bold mb-4">Daftar Produk</h2>
{#if data?.items?.length === 0}
	<p class="text-sm opacity-70">Belum ada produk.</p>
{:else}
	<div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
		{#each data.items as p}
			<div class="border rounded-xl overflow-hidden bg-white shadow">
				<div class="aspect-square bg-gray-100">
					{#if p.image}
						<img src={p.image} alt={p.name ?? p.title} class="w-full h-full object-cover" />
					{:else}
						<div class="w-full h-full grid place-items-center text-sm text-gray-500">No image</div>
					{/if}
				</div>
				<div class="p-4">
					<div class="font-semibold text-lg">{p.name ?? p.title ?? p.slug ?? p.$id}</div>
					<div class="text-slate-600 text-sm mb-2">{p.slug ?? p.$id}</div>
					<div class="font-bold text-blue-600 mb-2">{p.price ? `Rp ${p.price.toLocaleString('id-ID')}` : '-'}</div>
					<div class="flex gap-2 mt-2">
						<a class="px-3 py-1 rounded bg-blue-600 text-white" href={`/dashboard/products/${p.$id}/edit`}>Edit</a>
						<form method="POST" action="/dashboard/products?/delete" class="inline" on:submit={(e)=>{ if(!confirm('Hapus produk ini?')) e.preventDefault(); }}>
							<input type="hidden" name="id" value={p.$id} />
							<button class="px-3 py-1 rounded bg-red-600 text-white" type="submit">Delete</button>
						</form>
					</div>
				</div>
			</div>
		{/each}
	</div>
{/if}
