<script lang="ts">
  import Modal from "./Modal.svelte";
  export let open = false;
  export let title = "Konfirmasi";
  export let message = "Yakin?";
  export let confirmText = "Hapus";
  export let loading = false;
  export let onClose: () => void = () => {};
  export let onConfirm: () => void = () => {};
</script>

<Modal {open} {title} size="sm" {onClose}>
  <p class="text-sm text-gray-600">{message}</p>
  <div class="mt-6 flex justify-end gap-2">
    <button class="rounded-xl px-4 py-2 text-gray-700 hover:bg-gray-100" on:click={onClose}>Batal</button>
    <button class="rounded-xl bg-red-600 px-4 py-2 font-medium text-white hover:bg-red-700 disabled:opacity-50"
      on:click={onConfirm} disabled={loading}>
      {#if loading}<span class="animate-pulse mr-1">…</span>{/if}{confirmText}
    </button>
  </div>
</Modal>
