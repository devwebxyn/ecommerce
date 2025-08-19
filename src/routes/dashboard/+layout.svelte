<script lang="ts"> export let data: { admin?: { email: string } };</script>

<div class="min-h-screen bg-slate-50">
  <aside class="fixed inset-y-0 left-0 w-60 bg-white border-r border-slate-200 p-4 hidden md:block">
    <h2 class="text-lg font-extrabold tracking-tight">Virello Admin</h2>
    <p class="text-xs text-slate-500 mt-1">{data.admin?.email}</p>
    <nav class="mt-6 space-y-1">
      <a href="/dashboard" class="block px-3 py-2 rounded-lg hover:bg-slate-100">Overview</a>
      <a href="/dashboard/products" class="block px-3 py-2 rounded-lg hover:bg-slate-100">Products</a>
    </nav>
    <form method="POST" action="/admin/logout" class="mt-6">
      <button class="px-3 py-2 rounded-lg bg-slate-900 text-white w-full">Logout</button>
    </form>
  </aside>
  <main class="md:ml-60 p-4 md:p-8"><slot /></main>
</div>
