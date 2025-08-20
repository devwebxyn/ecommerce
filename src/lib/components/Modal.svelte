<script lang="ts">
  export let open = false;
  export let title = "";
  export let size: "sm" | "md" | "lg" = "md";
  export let onClose: () => void = () => {};
  $: maxW = size === "lg" ? "max-w-3xl" : size === "sm" ? "max-w-md" : "max-w-xl";
</script>

{#if open}
  <div class="fixed inset-0 z-[60]">
    <div
      class="absolute inset-0 bg-black/50 backdrop-blur-sm"
      role="button"
      tabindex="0"
      on:click={onClose}
      on:keydown={(e) => { if (e.key === 'Enter' || e.key === ' ') onClose(); }}
    ></div>
    <div class="absolute inset-0 flex items-center justify-center p-4">
      <div class={`w-full ${maxW} rounded-2xl bg-white shadow-2xl ring-1 ring-black/5`}>
        <div class="flex items-center justify-between border-b px-6 py-4">
          <h3 class="text-lg font-semibold">{title}</h3>
          <button class="rounded-lg p-2 hover:bg-black/5" on:click={onClose} aria-label="Close">✕</button>
        </div>
        <div class="px-6 py-5">
          <slot />
        </div>
      </div>
    </div>
  </div>
{/if}
