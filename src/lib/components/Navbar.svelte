<script lang="ts">
  export let cartCount = 0;

  let open = false;          // mobile menu
  let openCategories = false;

  const links = [
    { href: "#home", label: "Home" },
    { href: "#produk", label: "Produk" },
    { href: "#about", label: "Tentang" },
    { href: "#contact", label: "Kontak" }
  ];

  const categories = [
    "Smartphone", "Fashion", "Elektronik", "Rumah Tangga",
    "Gaming", "Aksesoris", "Kecantikan", "Olahraga"
  ];
</script>

<!-- NAV WRAPPER -->
<nav class="fixed top-0 inset-x-0 z-50">
  <!-- glass bar -->
  <div
    class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8
           mt-3 mb-8 rounded-2xl
           bg-white/65 backdrop-blur-xl supports-[backdrop-filter]:bg-white/55
           shadow-[0_10px_40px_-10px_rgba(0,0,0,0.25)]
           ring-1 ring-black/5"
  >
    <!-- gradient accent line -->
    <div class="h-0.5 w-full bg-gradient-to-r from-indigo-500 via-blue-500 to-cyan-400 rounded-t-2xl"></div>

    <div class="flex items-center justify-between gap-4 py-3">
      <!-- Brand -->
      <!-- di Navbar.svelte -->
<a href="/" class="flex items-center">
  <img src="/logo/logo.png" alt="Virello" class="h-24 w-24 drop-shadow-2xl animate-pulse" loading="eager" />
</a>


      <!-- Desktop: primary links -->
      <div class="hidden lg:flex items-center gap-2">
        <div class="group relative">
          <button
            class="px-3 py-2 rounded-lg text-[15px] font-medium text-slate-700 hover:text-slate-900
                   hover:bg-slate-100/70 transition"
            on:mouseenter={() => (openCategories = true)}
            on:mouseleave={() => (openCategories = false)}
          >
            Kategori
            <svg class="ml-1 inline h-4 w-4 opacity-70" viewBox="0 0 20 20" fill="currentColor">
              <path d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 10.94l3.71-3.71a.75.75 0 1 1 1.06 1.06l-4.24 4.24a.75.75 0 0 1-1.06 0L5.21 8.29a.75.75 0 0 1 .02-1.08z"/>
            </svg>
          </button>

          <!-- Mega dropdown -->
          <!-- svelte-ignore a11y_no_static_element_interactions -->
          <div
            class="absolute left-0 top-full pt-2"
            on:mouseenter={() => (openCategories = true)}
            on:mouseleave={() => (openCategories = false)}
          >
            <div class="w-[560px] rounded-2xl bg-white/95 backdrop-blur-xl ring-1 ring-black/5 p-5 shadow-xl transition
                        opacity-0 -translate-y-2 pointer-events-none
                        data-[open=true]:opacity-100 data-[open=true]:translate-y-0 data-[open=true]:pointer-events-auto"
                 data-open={openCategories}
            >
              <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {#each categories as c}
                  <a href="#produk"
                     class="group/item rounded-xl px-4 py-3 bg-slate-50 hover:bg-white transition
                            ring-1 ring-slate-200 hover:ring-slate-300">
                    <div class="text-sm font-semibold text-slate-800 group-hover/item:text-slate-900">{c}</div>
                    <div class="text-xs text-slate-500 mt-1">Lihat produk {c.toLowerCase()}</div>
                  </a>
                {/each}
              </div>
            </div>
          </div>
        </div>

        {#each links as l}
          <a href={l.href}
             class="px-3 py-2 rounded-lg text-[15px] font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100/70 transition">
            {l.label}
          </a>
        {/each}
      </div>

      <!-- Desktop: search -->
      <div class="hidden md:flex flex-1 max-w-md mx-2">
        <label class="relative w-full">
          <input
            placeholder="Cari produk premium…"
            class="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50/80 ring-1 ring-slate-200
                   focus:outline-none focus:ring-2 focus:ring-blue-500 transition placeholder:text-slate-400"
          />
          <svg class="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <circle cx="11" cy="11" r="7" stroke-width="2"></circle>
            <path d="M20 20l-3.5-3.5" stroke-width="2" stroke-linecap="round"></path>
          </svg>
        </label>
      </div>

      <!-- Actions -->
      <div class="flex items-center gap-2">
        <!-- svelte-ignore a11y_consider_explicit_label -->
        <button class="hidden sm:inline-flex px-3 py-2 rounded-lg text-slate-700 hover:bg-slate-100/70 transition">
          <svg class="h-5 w-5" viewBox="0 0 24 24" fill="currentColor"><path d="M16.5 3.75a5.25 5.25 0 0 0-4.5 2.47 5.25 5.25 0 0 0-9 2.78c0 5.25 7.5 9.75 9 10.5 1.5-.75 9-5.25 9-10.5a5.25 5.25 0 0 0-4.5-5.25z"/></svg>
        </button>

        <a href="#cart"
           class="relative inline-flex items-center gap-2 rounded-xl px-3 py-2
                  bg-gradient-to-r from-indigo-600 to-blue-600 text-white font-semibold
                  shadow-lg shadow-indigo-500/25 hover:opacity-95 transition">
          <svg class="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
            <path d="M3 3h2l.4 2M7 13h9l2.6-7H6.4M7 13L6 6M7 13l-2 7h13m-8 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2zm7 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2z"/>
          </svg>
          <span>Cart</span>
          <span class="absolute -top-2 -right-2 h-6 min-w-6 px-1 rounded-full bg-yellow-400 text-black text-xs grid place-items-center font-bold">
            {cartCount}
          </span>
        </a>

        <!-- Mobile menu button -->
        <button class="lg:hidden ml-1 rounded-xl p-2 hover:bg-slate-100/70 transition" on:click={() => (open = !open)} aria-label="Toggle menu" aria-expanded={open}>
          {#if open}
            <svg class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M6 18 18 6M6 6l12 12" stroke-width="2" stroke-linecap="round"/></svg>
          {:else}
            <svg class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M3 6h18M3 12h18M3 18h18" stroke-width="2" stroke-linecap="round"/></svg>
          {/if}
        </button>
      </div>
    </div>

    <!-- Mobile search -->
    <div class="md:hidden pb-3 px-1">
      <label class="relative block">
        <input
          placeholder="Cari produk…"
          class="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50/80 ring-1 ring-slate-200
                 focus:outline-none focus:ring-2 focus:ring-blue-500 transition placeholder:text-slate-400"
        />
        <svg class="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <circle cx="11" cy="11" r="7" stroke-width="2"></circle>
          <path d="M20 20l-3.5-3.5" stroke-width="2" stroke-linecap="round"></path>
        </svg>
      </label>
    </div>

    <!-- Mobile menu -->
    <div class="lg:hidden overflow-hidden transition-[max-height,opacity] duration-300"
         style="max-height: {open ? '360px' : '0px'}; opacity: {open ? 1 : 0}">
      <div class="pb-4 px-2 space-y-1">
        <button class="w-full flex items-center justify-between px-3 py-2 rounded-lg text-slate-700 hover:bg-slate-100/70"
                on:click={() => (openCategories = !openCategories)}>
          <span class="font-medium">Kategori</span>
          <svg class="h-4 w-4 opacity-70" viewBox="0 0 20 20" fill="currentColor">
            <path d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 10.94l3.71-3.71a.75.75 0 1 1 1.06 1.06l-4.24 4.24a.75.75 0 0 1-1.06 0L5.21 8.29a.75.75 0 0 1 .02-1.08z"/>
          </svg>
        </button>

        <div class="grid grid-cols-2 gap-2 px-1"
             style="max-height: {openCategories ? '320px' : '0px'}; opacity: {openCategories ? 1 : 0}"
        >
          {#each categories as c}
            <a href="#produk" class="rounded-xl px-3 py-2 bg-slate-50 hover:bg-white transition ring-1 ring-slate-200">
              <span class="text-sm font-semibold text-slate-800">{c}</span>
            </a>
          {/each}
        </div>

        {#each links as l}
          <a href={l.href} class="block px-3 py-2 rounded-lg text-slate-700 hover:bg-slate-100/70 font-medium">{l.label}</a>
        {/each}
      </div>
    </div>
  </div>
</nav>

<!-- Spacer supaya konten tidak ketutup navbar -->
<div class="h-32"></div>
