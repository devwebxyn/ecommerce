<script lang="ts">
  import { onMount } from "svelte";
  import { db, storage, Query, previewUrl } from "$lib/appwrite";
  import {
    PUBLIC_APPWRITE_DB_ID,
    PUBLIC_APPWRITE_PRODUCTS_COL_ID,
    PUBLIC_APPWRITE_BUCKET_ID
  } from "$env/static/public";

  const formatIDR = (n: number) =>
    new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);



  type Product = {
    $id: string;
    $createdAt: string;
    $updatedAt: string;
    $permissions: string[];
    $databaseId: string;
    $collectionId: string;
    $sequence: number;
    name: string;
    price: number;
    image?: string;
    imageId?: string;
    discount?: number;
    rating?: number;
    sold?: number;
    freeShipping?: boolean;
    isPublished?: boolean;
  };

  let items: Product[] = [];
  let loading = true;

  function imgUrl(p: Product) {
    if (p.image) return p.image;
    if (p.imageId && PUBLIC_APPWRITE_BUCKET_ID) {
      return previewUrl(PUBLIC_APPWRITE_BUCKET_ID, p.imageId, 500, 500);
    }
    return "https://via.placeholder.com/500?text=Virello";
  }

  onMount(async () => {
    try {
      const res = await db.listDocuments<Product>(
        PUBLIC_APPWRITE_DB_ID,
        PUBLIC_APPWRITE_PRODUCTS_COL_ID,
        [Query.equal("isPublished", true), Query.orderDesc("$createdAt"), Query.limit(36)]
      );
      items = res.documents;
    } finally {
      loading = false;
    }
  });
</script>

<section id="produk" class="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
  <h2 class="text-2xl sm:text-3xl font-extrabold text-center mb-6 text-slate-800">Rekomendasi untukmu</h2>

  {#if loading}
    <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-3">
      {#each Array(12) as _}
        <div class="border border-slate-200 rounded-xl overflow-hidden">
          <div class="aspect-square bg-slate-100 animate-pulse"></div>
          <div class="p-3 space-y-2">
            <div class="h-4 bg-slate-100 rounded animate-pulse"></div>
            <div class="h-4 w-1/2 bg-slate-100 rounded animate-pulse"></div>
          </div>
        </div>
      {/each}
    </div>
  {:else}
    <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-3">
      {#each items as p}
        <a href={`/produk/${p.$id}`}
           class="group border border-slate-200 hover:border-orange-400/70 rounded-xl overflow-hidden bg-white transition-shadow hover:shadow-md">
          <div class="relative aspect-square bg-slate-50">
            <img src={imgUrl(p)} alt={p.name} class="absolute inset-0 w-full h-full object-cover" loading="lazy" />
            {#if p.discount && p.discount > 0}
              <span class="absolute top-2 left-2 rounded px-1.5 py-0.5 text-[11px] font-bold bg-[#ee4d2d] text-white shadow">
                -{p.discount}%
              </span>
            {/if}
          </div>

          <div class="p-3">
            <div class="text-[13px] text-slate-700 line-clamp-2 min-h-[36px]">{p.name}</div>
            <div class="mt-1 flex items-baseline gap-1">
              <div class="text-[#ee4d2d] font-extrabold text-[15px]">{formatIDR(p.price)}</div>
            </div>
            <div class="mt-1 flex items-center justify-between text-[11px] text-slate-500">
              <div class="flex items-center gap-1"><span class="text-yellow-400">★</span><span>{(p.rating ?? 5).toFixed(1)}</span></div>
              <div>{p.sold ? `${p.sold.toLocaleString('id-ID')} terjual` : 'Baru'}</div>
            </div>
            {#if p.freeShipping}
              <div class="mt-1 inline-block text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700">
                Gratis Ongkir
              </div>
            {/if}
          </div>
        </a>
      {/each}
    </div>
  {/if}
</section>
