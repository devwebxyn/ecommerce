<script lang="ts">
  export let data;
  const p = data.product as any;
</script>

<section class="max-w-5xl mx-auto grid md:grid-cols-2 gap-8 py-8">
  <div class="aspect-square rounded-xl bg-gray-100 overflow-hidden">
    {#if p.image}
      <img src={p.image} alt={p.name ?? p.title} class="w-full h-full object-cover" />
    {:else}
      <div class="w-full h-full grid place-items-center text-sm text-gray-500">No image</div>
    {/if}
  </div>

  <div>
    <h1 class="text-3xl font-semibold">{p.name ?? p.title}</h1>
    {#if p.price !== undefined}
      <div class="mt-2 text-xl font-medium">Rp {Intl.NumberFormat('id-ID').format(p.price)}</div>
    {/if}
    {#if p.stock !== undefined}
      <div class="mt-1 text-sm opacity-70">Stock: {p.stock}</div>
    {/if}

    <div class="prose mt-4">{p.description}</div>
    <!-- taruh tombol add-to-cart dll di sini -->
  </div>
</section>
