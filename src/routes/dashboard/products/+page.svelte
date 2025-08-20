
<script lang="ts">
  export let form: any;
  export let data: any;
</script>

<h1 class="text-xl font-bold mb-4">Tambah Produk</h1>

<form method="POST" enctype="multipart/form-data" class="space-y-4 max-w-xl">
  <label class="block">
    <span class="text-sm">Nama Produk</span>
    <input name="name" required class="w-full rounded-xl ring-1 ring-slate-300 px-3 py-2" />
  </label>

  <div class="grid grid-cols-2 gap-3">
    <label class="block">
      <span class="text-sm">Harga (Rp)</span>
      <input name="price" type="number" min="0" required class="w-full rounded-xl ring-1 ring-slate-300 px-3 py-2" />
    </label>
    <label class="block">
      <span class="text-sm">Diskon (%)</span>
      <input name="discount" type="number" min="0" max="100" value="0" class="w-full rounded-xl ring-1 ring-slate-300 px-3 py-2" />
    </label>
  </div>

  <div class="grid grid-cols-2 gap-3">
    <label class="block">
      <span class="text-sm">Rating</span>
      <input name="rating" type="number" min="0" max="5" step="0.1" value="5" class="w-full rounded-xl ring-1 ring-slate-300 px-3 py-2" />
    </label>
    <label class="block">
      <span class="text-sm">Terjual</span>
      <input name="sold" type="number" min="0" value="0" class="w-full rounded-xl ring-1 ring-slate-300 px-3 py-2" />
    </label>
  </div>

  <label class="flex items-center gap-2">
    <input type="checkbox" name="freeShipping" class="h-4 w-4" />
    <span class="text-sm">Gratis Ongkir</span>
  </label>

  <label class="block">
    <span class="text-sm">Gambar (opsional)</span>
    <input name="image" type="file" accept="image/*" class="w-full" />
  </label>

  <label class="flex items-center gap-2">
    <input type="checkbox" name="isPublished" checked class="h-4 w-4" />
    <span class="text-sm">Publish</span>
  </label>


  {#if form?.error}<p class="text-red-600 text-sm">{form.error}</p>{/if}
  {#if form?.ok}<p class="text-emerald-600 text-sm">Produk tersimpan</p>{/if}

  <button class="rounded-xl bg-blue-600 text-white px-5 py-2 font-semibold">Simpan</button>
  </form>

  <h2 class="text-xl font-bold mt-8 mb-4">Daftar Produk</h2>
  {#if data?.items?.length === 0}
    <p class="text-sm opacity-70">Belum ada produk.</p>
  {:else}
    <div class="overflow-x-auto rounded-xl border">
      <table class="min-w-full text-sm">
        <thead class="bg-gray-50">
          <tr>
            <th class="px-4 py-2 text-left">Name</th>
            <th class="px-4 py-2">Price</th>
            <th class="px-4 py-2">Stock</th>
            <th class="px-4 py-2">Slug</th>
            <th class="px-4 py-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {#each data.items as p}
            <tr class="border-t">
              <td class="px-4 py-2">
                <a class="hover:underline" href={`/products/${p.slug ?? p.$id}`} target="_blank">{p.name ?? p.title ?? p.slug ?? p.$id}</a>
              </td>
              <td class="px-4 py-2 text-center">{p.price ?? '-'}</td>
              <td class="px-4 py-2 text-center">{p.stock ?? '-'}</td>
              <td class="px-4 py-2 text-center">{p.slug ?? '-'}</td>
              <td class="px-4 py-2 flex gap-2 justify-center">
                <a class="px-3 py-1 rounded bg-blue-600 text-white" href={`/dashboard/products/${p.$id}/edit`}>Edit</a>
                <form method="POST" action="?/delete" class="inline" on:submit={(e)=>{ if(!confirm('Hapus produk ini?')) e.preventDefault(); }}>
                  <input type="hidden" name="id" value={p.$id} />
                  <button class="px-3 py-1 rounded bg-red-600 text-white" type="submit">Delete</button>
                </form>
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  {/if}
