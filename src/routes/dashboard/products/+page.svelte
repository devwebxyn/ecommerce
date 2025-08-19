<script lang="ts"> export let form: any; </script>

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
