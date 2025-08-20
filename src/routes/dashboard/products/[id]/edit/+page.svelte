<script lang="ts">
  import type { PageData } from './$types';
  import { enhance } from '$app/forms';
  export let data: PageData;
  const p = data.doc as any;
</script>

<h1 class="text-2xl font-semibold mb-4">Edit Product</h1>

<form method="POST" action="?/save" use:enhance class="grid gap-3 max-w-2xl">
  <label class="grid gap-1">
    <span>Name</span>
    <input name="name" class="border rounded px-3 py-2" value={p.name ?? p.title ?? ''} />
  </label>

  <div class="grid grid-cols-2 gap-3">
    <label class="grid gap-1">
      <span>Price</span>
      <input name="price" type="number" min="0" step="1" class="border rounded px-3 py-2" value={p.price ?? 0} />
    </label>
    <label class="grid gap-1">
      <span>Stock</span>
      <input name="stock" type="number" min="0" step="1" class="border rounded px-3 py-2" value={p.stock ?? 0} />
    </label>
  </div>

  <label class="grid gap-1">
    <span>Slug (opsional, untuk URL)</span>
    <input name="slug" class="border rounded px-3 py-2" value={p.slug ?? ''} />
  </label>

  <label class="grid gap-1">
    <span>Description</span>
    <textarea name="description" rows="6" class="border rounded px-3 py-2">{p.description ?? ''}</textarea>
  </label>

  <div class="flex gap-2">
    <a class="px-4 py-2 rounded border" href="/dashboard/products">Cancel</a>
    <button class="px-4 py-2 rounded bg-blue-600 text-white">Save</button>
  </div>
</form>
