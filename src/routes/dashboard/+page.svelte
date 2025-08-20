<script lang="ts">
  import { formatIDR } from "$lib/utils";
  export let data: {
    stats: { total: number; active: number; drafts: number; totalStock: number; totalValue: number; };
    latest: Array<{ $id:string; name:string; price:number; stock:number; isPublished:boolean; imageUrl?: string }>;
  };
</script>

<div class="space-y-8">
  <div>
    <h1 class="text-2xl font-semibold">Dashboard</h1>
    <p class="text-gray-600">Selamat datang di Virello Admin.</p>
  </div>

  <section class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
    <div class="rounded-2xl border bg-white p-5 shadow-sm"><div class="text-sm text-gray-500">Total Produk</div><div class="mt-2 text-2xl font-bold">{data.stats.total}</div></div>
    <div class="rounded-2xl border bg-white p-5 shadow-sm"><div class="text-sm text-gray-500">Produk Aktif</div><div class="mt-2 text-2xl font-bold">{data.stats.active}</div></div>
    <div class="rounded-2xl border bg-white p-5 shadow-sm"><div class="text-sm text-gray-500">Draft</div><div class="mt-2 text-2xl font-bold">{data.stats.drafts}</div></div>
    <div class="rounded-2xl border bg-white p-5 shadow-sm"><div class="text-sm text-gray-500">Total Stok</div><div class="mt-2 text-2xl font-bold">{data.stats.totalStock}</div></div>
  </section>

  <section class="rounded-2xl border bg-white p-6 shadow-sm">
    <div class="flex items-center justify-between">
      <h2 class="text-lg font-semibold">Nilai Persediaan</h2>
      <div class="text-xl font-bold">{formatIDR(data.stats.totalValue)}</div>
    </div>
  </section>

  <section class="rounded-2xl border bg-white p-6 shadow-sm">
    <h2 class="mb-4 text-lg font-semibold">Produk Terbaru</h2>
    {#if data.latest.length === 0}
      <div class="text-sm text-gray-500">Belum ada produk.</div>
    {:else}
      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {#each data.latest as p}
          <div class="rounded-xl border overflow-hidden bg-white">
            {#if p.imageUrl}
              <img src={p.imageUrl} alt={p.name} class="w-full aspect-[16/9] object-cover" />
            {/if}
            <div class="p-4">
              <div class="font-medium">{p.name}</div>
              <div class="text-sm text-gray-600">{formatIDR(p.price)} • Stok {p.stock}</div>
            </div>
          </div>
        {/each}
      </div>
    {/if}
  </section>
</div>
