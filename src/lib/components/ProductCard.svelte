<script lang="ts">
  import { formatIDR } from "$lib/utils";
  export let item: any;
  export let onEdit: (p: any) => void;
  export let onDelete: (p: any) => void;
</script>

<div class="group rounded-2xl border bg-white shadow-sm hover:shadow-md transition overflow-hidden">
  <div class="aspect-[16/10] w-full bg-gray-50">
    {#if item.imageUrl}
      <img src={item.imageUrl} alt={item.name} class="h-full w-full object-cover" loading="lazy" />
    {:else}
      <div class="flex h-full w-full items-center justify-center text-gray-400">No Image</div>
    {/if}
  </div>

  <div class="space-y-1 p-4">
    <div class="flex items-start justify-between gap-3">
      <h4 class="line-clamp-1 text-base font-semibold">{item.name}</h4>
      {#if item.isPublished}
        <span class="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-medium text-emerald-700">Aktif</span>
      {:else}
        <span class="rounded-full bg-gray-200 px-2 py-0.5 text-[11px] font-medium text-gray-700">Draft</span>
      {/if}
    </div>
    <div class="text-sm text-gray-600">{formatIDR(item.price)} • Stok {item.stock}</div>

    <div class="mt-3 flex gap-2">
      <button class="flex-1 rounded-xl border px-3 py-2 text-sm hover:bg-gray-50"
        on:click={() => onEdit(item)}>Edit</button>
      <button class="flex-1 rounded-xl bg-red-600 px-3 py-2 text-sm font-medium text-white hover:bg-red-700"
        on:click={() => onDelete(item)}>Delete</button>
    </div>
  </div>
</div>
