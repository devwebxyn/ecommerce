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
	slug: string;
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
  <!-- Daftar produk dipindahkan ke overview admin -->
  {/if}
</section>
