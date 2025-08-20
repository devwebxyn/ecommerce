<script lang="ts">
  import type { PageData } from "./$types";
  import { enhance } from "$app/forms"; // ❗️hapus SubmitFunction (tidak tersedia di versi kamu)

  export let data: PageData & {
    product: {
      $id: string; name: string; price: number; stock: number; description: string;
      imageUrl?: string; freeShipping?: boolean; rating?: number; sold?: number;
    };
    reviews: {
      items: Array<{ id: string; name: string; rating: number; comment: string; createdAt: string; imageUrls: string[]; videoUrls: string[] }>;
      count: number; average: number;
    };
  };

  const formatIDR = (n: number) =>
    new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);

  // ❗️definisikan type ringan sendiri agar TS tidak error
  type EnhanceCallbackArg = { result: { type: "success" | "failure" | "redirect" | "error" } };

  const afterSubmit = () => {
    return async ({ result }: EnhanceCallbackArg) => {
      if (result.type === "success") location.reload();
    };
  };
</script>

<!-- HERO GAMBAR DI ATAS -->
<section class="bg-white">
  <div class="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6">
    <div class="rounded-2xl border bg-white overflow-hidden">
      {#if data.product.imageUrl}
        <img src={data.product.imageUrl} alt={data.product.name} class="w-full max-h-[520px] object-contain" />
      {:else}
        <!-- ❗️jangan self-closing -->
        <div class="aspect-[16/9] bg-slate-100"></div>
      {/if}
    </div>
  </div>
</section>

<!-- DETAIL (judul, harga, rating, CTA, badges) -->
<section class="bg-white">
  <div class="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pb-10">
    <h1 class="text-2xl sm:text-3xl font-bold">{data.product.name}</h1>

    <div class="mt-2 flex flex-wrap items-center gap-3 text-sm text-slate-600">
      <div class="flex items-center gap-1">
        {#each Array(5) as _, i}
          <svg viewBox="0 0 20 20" class="h-4 w-4">
            <path
              d="M10 1.5l2.47 5.01 5.53.8-4 3.9.94 5.5-4.94-2.6-4.94 2.6.94-5.5-4-3.9 5.53-.8L10 1.5z"
              fill={i < Math.round(data.reviews.average) ? "currentColor" : "none"}
              stroke="currentColor"
            />
          </svg>
        {/each}
        <span class="ml-1 font-medium">{data.reviews.average.toFixed(1)}</span>
        <a href="#ulasan" class="underline text-slate-700">({data.reviews.count} ulasan)</a>
      </div>
      {#if data.product.sold}<span>• Terjual {data.product.sold}</span>{/if}
      <span>• Stok: {data.product.stock}</span>
    </div>

    <div class="mt-4 text-2xl sm:text-3xl font-semibold">{formatIDR(data.product.price)}</div>

    <div class="mt-5 flex flex-wrap gap-3">
      <button class="rounded-xl bg-slate-900 text-white px-5 py-3 hover:bg-slate-800">Tambah ke Keranjang</button>
      <button class="rounded-xl border px-5 py-3 hover:bg-slate-50">Beli Sekarang</button>
    </div>

    <div class="mt-6 flex flex-wrap gap-2">
      {#if data.product.freeShipping}
        <span class="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-[12px] text-emerald-700 ring-1 ring-emerald-200">🚚 Gratis Ongkir</span>
      {/if}
      <span class="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-[12px] text-indigo-700 ring-1 ring-indigo-200">✅ Garansi 7 Hari</span>
      <span class="inline-flex items-center gap-2 rounded-full bg-amber-50 px-3 py-1 text-[12px] text-amber-700 ring-1 ring-amber-200">💳 COD Tersedia</span>
      <span class="inline-flex items-center gap-2 rounded-full bg-slate-50 px-3 py-1 text-[12px] text-slate-700 ring-1 ring-slate-200">🛡️ Barang Original</span>
    </div>
  </div>
</section>

<!-- DESKRIPSI + ULASAN -->
<section class="bg-slate-50/60">
  <div class="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10 grid gap-8">
    <!-- Deskripsi panjang -->
    <div class="rounded-2xl border bg-white p-6 shadow-sm">
      <h2 class="text-lg font-semibold mb-3">Deskripsi Produk</h2>
      <div class="prose prose-slate max-w-none">
        {@html (data.product.description || "Belum ada deskripsi.").replace(/\n/g, "<br/>")}
      </div>
    </div>

    <!-- Ulasan -->
    <div id="ulasan" class="rounded-2xl border bg-white p-6 shadow-sm">
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-lg font-semibold">Ulasan Pembeli</h2>
        <div class="text-sm text-slate-600">Rata-rata {data.reviews.average.toFixed(1)} / 5 • {data.reviews.count} ulasan</div>
      </div>

      {#if data.reviews.items.length === 0}
        <div class="text-sm text-slate-600">Belum ada ulasan.</div>
      {:else}
        <ul class="space-y-5">
          {#each data.reviews.items as r (r.id)}
            <li class="rounded-xl border p-4">
              <div class="flex items-center justify-between">
                <div class="font-medium">{r.name}</div>
                <div class="text-xs text-slate-500">{new Date(r.createdAt).toLocaleDateString("id-ID")}</div>
              </div>
              <div class="mt-1 flex items-center gap-1 text-amber-500">
                {#each Array(5) as _, i}
                  <svg viewBox="0 0 20 20" class="h-4 w-4">
                    <path
                      d="M10 1.5l2.47 5.01 5.53.8-4 3.9.94 5.5-4.94-2.6-4.94 2.6.94-5.5-4-3.9 5.53-.8L10 1.5z"
                      fill={i < r.rating ? "currentColor" : "none"}
                      stroke="currentColor"
                    />
                  </svg>
                {/each}
              </div>
              <p class="mt-2 text-sm text-slate-700 whitespace-pre-line">{r.comment}</p>

              {#if r.imageUrls.length || r.videoUrls.length}
                <div class="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {#each r.imageUrls as u}
                    <a href={u} target="_blank" class="block rounded-lg overflow-hidden border">
                      <img src={u} class="w-full h-36 object-cover" alt="lampiran" loading="lazy" />
                    </a>
                  {/each}
                  {#each r.videoUrls as v}
                    <video src={v} controls class="w-full h-36 rounded-lg border object-cover" aria-label="Video ulasan">
                      <!-- ❗️tambahkan track untuk a11y -->
                      <track kind="captions" />
                    </video>
                  {/each}
                </div>
              {/if}
            </li>
          {/each}
        </ul>
      {/if}

      <!-- Form tambah ulasan (teks + gambar/video) -->
      <form method="post" action="?/review" use:enhance={afterSubmit} class="mt-6 grid gap-3" enctype="multipart/form-data">
        <input type="hidden" name="productId" value={data.product.$id} />
        <div class="grid gap-3 sm:grid-cols-2">
          <label class="space-y-1">
            <span class="text-sm">Nama</span>
            <input name="name" required maxlength="80" class="w-full rounded-xl border px-3 py-2" />
          </label>
          <label class="space-y-1">
            <span class="text-sm">Rating</span>
            <select name="rating" required class="w-full rounded-xl border px-3 py-2">
              <option value="5">5 - Sangat Puas</option>
              <option value="4">4 - Puas</option>
              <option value="3">3 - Cukup</option>
              <option value="2">2 - Kurang</option>
              <option value="1">1 - Buruk</option>
            </select>
          </label>
        </div>

        <label class="space-y-1">
          <span class="text-sm">Komentar</span>
          <textarea name="comment" rows="4" required maxlength="5000" class="w-full rounded-xl border px-3 py-2"></textarea>
        </label>

        <label class="space-y-1">
          <span class="text-sm">Lampiran (gambar/video, boleh beberapa, maks 10MB/file)</span>
          <input name="files" type="file" multiple accept="image/*,video/*" class="w-full rounded-xl border px-3 py-2" />
        </label>

        <div class="flex justify-end">
          <button class="rounded-xl bg-slate-900 text-white px-5 py-3 hover:bg-slate-800">Kirim Ulasan</button>
        </div>
      </form>
    </div>
  </div>
</section>
