<script lang="ts">
  import { onMount, onDestroy } from "svelte";

  type Slide = {
    src: string;
    alt: string;
    // overlay copy (opsional)
    title?: string;
    subtitle?: string;
    cta?: { label: string; href: string };
    theme?: "purple" | "orange" | "green";
  };

  export let intervalMs = 4500;
  export let slides: Slide[] = [
    {
      src: "/banners/hero-1.webp",
      alt: "Official store authenticity",
      title: "Official Store, 100% Ori",
      subtitle: "Belanja aman dengan garansi keaslian.",
      cta: { label: "Cek Sekarang", href: "#produk" },
      theme: "purple"
    },
    {
      src: "/banners/hero-2.webp",
      alt: "Mega deals flash sale",
      title: "Mega Deals Hari Ini",
      subtitle: "Diskon spesial & stok terbatas!",
      cta: { label: "Lihat Promo", href: "#produk" },
      theme: "orange"
    },
    {
      src: "/banners/hero-3.webp",
      alt: "Gratis ongkir nationwide",
      title: "Gratis Ongkir",
      subtitle: "Pengiriman cepat ke seluruh Indonesia.",
      cta: { label: "Belanja Sekarang", href: "#produk" },
      theme: "green"
    }
  ];

  let i = 0;
  let hovering = false;
  let timer: number | undefined;

  function next() { i = (i + 1) % slides.length; }
  function prev() { i = (i - 1 + slides.length) % slides.length; }
  function go(n: number) { i = n; }

  function start() {
    stop();
    timer = window.setInterval(() => { if (!hovering) next(); }, intervalMs);
  }
  function stop() {
    if (timer) window.clearInterval(timer);
  }

  onMount(() => { start(); });
  onDestroy(() => stop());
</script>

<section
  id="home"
  class="relative max-w-7xl mx-auto mt-4 px-4 sm:px-6 lg:px-8"
  aria-label="Promotional banners"
>
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div
    class="relative overflow-hidden rounded-3xl
           shadow-[0_20px_60px_-20px_rgba(0,0,0,0.35)]
           ring-1 ring-black/5"
    on:mouseenter={() => (hovering = true)}
    on:mouseleave={() => (hovering = false)}
  >
    <!-- Slides -->
    <div class="relative h-[220px] sm:h-[280px] md:h-[360px] lg:h-[420px]">
      {#each slides as s, idx}
        <img
          src={s.src}
          alt={s.alt}
          class="absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ease-out
                 {i === idx ? 'opacity-100' : 'opacity-0'}"
          decoding="async"
          loading={idx === 0 ? "eager" : "lazy"}
        />
      {/each}

      <!-- Gradient overlay for text readability (theme-aware) -->
      {#if slides[i]?.theme}
        <div class="absolute inset-0 pointer-events-none">
          {#if slides[i].theme === "purple"}
            <div class="absolute inset-0 bg-gradient-to-r from-purple-900/65 via-purple-900/35 to-transparent"></div>
          {:else if slides[i].theme === "orange"}
            <div class="absolute inset-0 bg-gradient-to-r from-orange-900/65 via-orange-900/35 to-transparent"></div>
          {:else if slides[i].theme === "green"}
            <div class="absolute inset-0 bg-gradient-to-r from-emerald-900/65 via-emerald-900/35 to-transparent"></div>
          {/if}
        </div>
      {/if}

      <!-- Copy overlay (align kiri) -->
      <div class="absolute inset-y-0 left-0 w-[55%] max-w-[680px] flex items-center">
        <div class="p-6 sm:p-10">
          <h1 class="text-white drop-shadow-md text-3xl sm:text-4xl md:text-5xl font-extrabold leading-tight">
            {slides[i].title}
          </h1>
          {#if slides[i].subtitle}
            <p class="mt-3 text-white/90 text-sm sm:text-base md:text-lg">{slides[i].subtitle}</p>
          {/if}
          {#if slides[i].cta}
            <a href={slides[i].cta?.href}
               class="mt-5 inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-sm sm:text-base font-semibold
                      bg-white text-slate-900 shadow-lg hover:opacity-95 transition">
              {slides[i].cta?.label}
              <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M5 12h14M13 5l7 7-7 7" stroke-width="2" stroke-linecap="round"/></svg>
            </a>
          {/if}
        </div>
      </div>

      <!-- Arrows -->
      <button class="absolute left-3 top-1/2 -translate-y-1/2 grid place-items-center
                     h-10 w-10 rounded-full bg-white/90 hover:bg-white shadow ring-1 ring-black/5
                     transition"
              on:click={prev} aria-label="Previous slide">
        <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path d="M15 18l-6-6 6-6" stroke-width="2" stroke-linecap="round"/>
        </svg>
      </button>
      <button class="absolute right-3 top-1/2 -translate-y-1/2 grid place-items-center
                     h-10 w-10 rounded-full bg-white/90 hover:bg-white shadow ring-1 ring-black/5
                     transition"
              on:click={next} aria-label="Next slide">
        <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path d="M9 6l6 6-6 6" stroke-width="2" stroke-linecap="round"/>
        </svg>
      </button>

      <!-- Dots -->
      <div class="absolute bottom-3 left-0 right-0 flex justify-center gap-2">
        {#each slides as _, idx}
          <!-- svelte-ignore element_invalid_self_closing_tag -->
          <button
            class="h-2.5 rounded-full transition
                   {i === idx ? 'w-6 bg-white' : 'w-2.5 bg-white/60 hover:bg-white/80'}"
            on:click={() => go(idx)}
            aria-label={`Go to slide ${idx + 1}`}
          />
        {/each}
      </div>
    </div>
  </div>
</section>
