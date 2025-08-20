<script lang="ts">
  import { onMount } from "svelte";
  import { db, Query, previewUrl } from "$lib/appwrite";
  import type { Models } from "appwrite";
  import {
    PUBLIC_APPWRITE_DB_ID,
    PUBLIC_APPWRITE_PRODUCTS_COL_ID,
    PUBLIC_APPWRITE_BUCKET_ID,
    PUBLIC_APPWRITE_ENDPOINT,
    PUBLIC_APPWRITE_PROJECT_ID
  } from "$env/static/public";

  const formatIDR = (n: number) =>
    new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);

  // ✅ WAJIB: extend Models.Document agar cocok dengan constraint Appwrite
  type ProductDoc = Models.Document & {
    slug?: string;
    name: string;
    price: number;
    image?: string;   // URL langsung (opsional)
    imageId?: string; // fileId di Appwrite Storage
    imageFileId?: string; // fileId alternatif dari Appwrite
    discount?: number;
    rating?: number;
    sold?: number;
    freeShipping?: boolean;
    isPublished?: boolean;
  };

  let items: ProductDoc[] = [];
  let loading = true;

  // URL preview absolut (hindari proxy /api/*)
  function imgUrl(p: ProductDoc) {
    if (p.image) return p.image;
    const fileId = p.imageFileId || p.imageId;
    if (fileId && PUBLIC_APPWRITE_BUCKET_ID) return previewUrl(PUBLIC_APPWRITE_BUCKET_ID, fileId, 600, 600);
    return "/logo/logo.png"; // fallback ke gambar lokal agar selalu tampil
  }

  let errorMsg = "";
  onMount(async () => {
    try {
      const res = await db.listDocuments<ProductDoc>(
        PUBLIC_APPWRITE_DB_ID,
        PUBLIC_APPWRITE_PRODUCTS_COL_ID,
        [Query.equal("isPublished", true), Query.orderDesc("$createdAt"), Query.limit(36)]
      );
      items = res.documents;
      if (!items.length) {
        errorMsg = "Produk belum tersedia atau belum dipublish. Cek status publish dan permission di dashboard admin.";
      }
    } catch (err: any) {
      errorMsg = `Gagal memuat produk: ${err?.message ?? err}`;
      console.error("Appwrite product list error:", err);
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
    {#if errorMsg}
      <div class="text-center py-8 text-red-600 font-semibold">{errorMsg}</div>
    {:else}
      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-3">
        {#each items as p (p.$id)}
          <!-- Link ke halaman detail. Fallback: pakai $id jika slug tidak ada -->
          <a href={`/product/${p.slug || p.$id}`} class="group border border-slate-200 rounded-xl overflow-hidden bg-white hover:shadow-md transition">
            <div class="aspect-square bg-slate-50">
              <img src={imgUrl(p)} alt={p.name} class="w-full h-full object-cover" loading="lazy" />
            </div>
            <div class="p-3 space-y-1">
              <div class="text-sm font-medium line-clamp-2 group-hover:underline">{p.name}</div>
              <div class="text-[13px] text-slate-600">{formatIDR(p.price)}</div>
              {#if p.sold}
                <div class="text-[12px] text-slate-500">Terjual {p.sold}</div>
              {/if}
            </div>
          </a>
        {/each}
      </div>
    {/if}
  {/if}
</section>
