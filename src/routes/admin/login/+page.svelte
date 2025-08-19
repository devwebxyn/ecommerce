<script lang="ts"> export let form: any; </script>

<section class="min-h-[60vh] grid place-items-center px-4">
  <form method="POST" class="w-full max-w-sm space-y-4 bg-white rounded-2xl p-6 shadow ring-1 ring-slate-200">
    <h1 class="text-xl font-bold text-slate-800">Admin Login</h1>

    <label class="block space-y-1">
      <span class="text-sm text-slate-600">Email</span>
      <input name="email" type="email" required class="w-full rounded-xl ring-1 ring-slate-300 px-3 py-2 focus:ring-2 focus:ring-blue-500" />
    </label>

    <label class="block space-y-1">
      <span class="text-sm text-slate-600">Password</span>
      <input name="password" type="password" required class="w-full rounded-xl ring-1 ring-slate-300 px-3 py-2 focus:ring-2 focus:ring-blue-500" />
    </label>

    {#if form?.error && (form?.status === 400 || form?.status === 500)}
      <p class="text-sm text-red-600">{form.error}</p>
    {/if}

    <button class="w-full rounded-xl bg-blue-600 text-white py-2 font-semibold hover:opacity-95">Masuk</button>
  </form>
</section>
