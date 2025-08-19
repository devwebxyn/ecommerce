<script lang="ts">
  import Navbar from "$lib/components/Navbar.svelte";
  import HeroCarousel from "$lib/components/HeroCarousel.svelte";
  import ProdukSection from "$lib/components/ProdukSection.svelte";
  import CTASection from "$lib/components/CTASection.svelte";
  import Footer from "$lib/components/Footer.svelte";
</script>

<Navbar cartCount={0} />
<HeroCarousel intervalMs={4500} />
<ProdukSection />
<CTASection />
<Footer />
