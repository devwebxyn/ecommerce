<script lang="ts">
  import ProductCard from "$lib/components/ProductCard.svelte";
  import Modal from "$lib/components/Modal.svelte";
  import ConfirmDialog from "$lib/components/ConfirmDialog.svelte";
  import { enhance } from "$app/forms";

  // tipe ringan biar enak di-TS
  type Product = {
    $id: string;
    name: string;
    price: number;
    stock: number;
    description?: string;
    isPublished: boolean;
    imageFileId?: string;
    imageUrl?: string;
  };

  // data dari +page.server.ts
  export let data: { products: Product[] };

  // UI state
  let addOpen = false;
  let editOpen = false;
  let delOpen = false;
  let current: Product | null = null;
  let loading = false;

  // ✅ ini cara yang benar untuk menangkap 'result' dari enhance
  import type { ActionResult } from "@sveltejs/kit";

  const handleEnhance = () => {
    return async ({ result }: { result: ActionResult }) => {
      if (result.type === "success") {
        addOpen = false;
        editOpen = false;
        delOpen = false;
        // refresh supaya preview URL Storage pasti terbaru
        location.reload();
      }
    };
  };

  function openAdd() { addOpen = true; }
  function openEdit(p: Product) { current = p; editOpen = true; }
  function openDelete(p: Product) { current = p; delOpen = true; }
</script>

<div class="flex items-center justify-between">
  <h1 class="text-2xl font-semibold">Products</h1>
  <button class="rounded-2xl bg-slate-900 px-4 py-2 text-white hover:bg-slate-800" on:click={openAdd}>
    + Add Product
  </button>
</div>

{#if data.products?.length}
  <div class="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
    {#each data.products as p (p.$id)}
      <ProductCard item={p} onEdit={openEdit} onDelete={openDelete} />
    {/each}
  </div>
{:else}
  <div class="mt-10 rounded-2xl border bg-white p-8 text-center text-gray-600">
    Belum ada produk. Tambahkan sekarang.
  </div>
{/if}

<!-- ADD -->
<Modal bind:open={addOpen} title="Tambah Produk" size="lg" onClose={() => (addOpen = false)}>
  <form
    method="post"
    action="?/create"
    enctype="multipart/form-data"
    use:enhance={handleEnhance}
    class="grid gap-4 sm:grid-cols-2"
  >
    <label class="space-y-1">
      <span class="text-sm">Nama</span>
      <input name="name" required class="w-full rounded-xl border px-3 py-2" />
    </label>
    <label class="space-y-1">
      <span class="text-sm">Harga (IDR)</span>
      <input name="price" type="number" min="0" required class="w-full rounded-xl border px-3 py-2" />
    </label>
    <label class="space-y-1">
      <span class="text-sm">Stok</span>
      <input name="stock" type="number" min="0" required class="w-full rounded-xl border px-3 py-2" />
    </label>
    <label class="space-y-1">
      <span class="text-sm">Gambar</span>
      <input name="image" type="file" accept="image/*" class="w-full rounded-xl border px-3 py-2" />
    </label>
    <label class="col-span-full space-y-1">
      <span class="text-sm">Deskripsi</span>
      <textarea name="description" rows="3" class="w-full rounded-xl border px-3 py-2"></textarea>
    </label>
    <label class="col-span-full inline-flex items-center gap-2 text-sm">
      <input type="checkbox" name="isPublished" class="h-4 w-4 rounded border" />
      Published
    </label>
    <div class="col-span-full flex justify-end gap-2 pt-2">
      <button type="button" class="rounded-xl px-4 py-2 hover:bg-gray-100" on:click={() => (addOpen = false)}>Batal</button>
      <button class="rounded-xl bg-slate-900 px-4 py-2 font-medium text-white hover:bg-slate-800">Simpan</button>
    </div>
  </form>
</Modal>

<!-- EDIT -->
<Modal bind:open={editOpen} title="Edit Produk" size="lg" onClose={() => (editOpen = false)}>
  {#if current}
    <form
      method="post"
      action="?/update"
      enctype="multipart/form-data"
      use:enhance={handleEnhance}
      class="grid gap-4 sm:grid-cols-2"
    >
      <input type="hidden" name="id" value={current.$id} />
      <input type="hidden" name="oldImage" value={current.imageFileId ?? ""} />
      <label class="space-y-1">
        <span class="text-sm">Nama</span>
        <input name="name" required class="w-full rounded-xl border px-3 py-2" value={current.name} />
      </label>
      <label class="space-y-1">
        <span class="text-sm">Harga (IDR)</span>
        <input name="price" type="number" min="0" required class="w-full rounded-xl border px-3 py-2" value={current.price} />
      </label>
      <label class="space-y-1">
        <span class="text-sm">Stok</span>
        <input name="stock" type="number" min="0" required class="w-full rounded-xl border px-3 py-2" value={current.stock} />
      </label>
      <label class="space-y-1">
        <span class="text-sm">Ganti Gambar (opsional)</span>
        <input name="image" type="file" accept="image/*" class="w-full rounded-xl border px-3 py-2" />
      </label>
      <label class="col-span-full space-y-1">
        <span class="text-sm">Deskripsi</span>
        <textarea name="description" rows="3" class="w-full rounded-xl border px-3 py-2">{current.description}</textarea>
      </label>
      <label class="col-span-full inline-flex items-center gap-2 text-sm">
        <input type="checkbox" name="isPublished" class="h-4 w-4 rounded border" checked={current.isPublished} />
        Published
      </label>
      <div class="col-span-full flex justify-end gap-2 pt-2">
        <button type="button" class="rounded-xl px-4 py-2 hover:bg-gray-100" on:click={() => (editOpen = false)}>Batal</button>
        <button class="rounded-xl bg-slate-900 px-4 py-2 font-medium text-white hover:bg-slate-800">Update</button>
      </div>
    </form>
  {/if}
</Modal>

<!-- DELETE -->
<ConfirmDialog
  bind:open={delOpen}
  title="Hapus Produk"
  message={current ? `Yakin hapus "${current.name}"? Tindakan ini tidak dapat dibatalkan.` : "Yakin hapus?"}
  {loading}
  onClose={() => (delOpen = false)}
  onConfirm={() => {
    if (!current) return;
    const f = new FormData();
    f.set("id", current.$id);
    f.set("imageFileId", current.imageFileId ?? "");
    loading = true;
    fetch("?/delete", { method: "POST", body: f }).then(() => location.reload());
  }}
/>
