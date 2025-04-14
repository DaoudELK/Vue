<template>
  <div>
    <!-- Header -->
    <header class="bg-black text-purple-500 text-center py-4 text-3xl font-bold">
      <RouterLink to="/" class="hover: hover:text-purple-300 transition"> Attendo </RouterLink>
    </header>

    <!-- Navigation + Google Button -->
    <nav class="flex items-center justify-between bg-gray-100 px-6 py-3 shadow">
      <div class="flex space-x-6 text-gray-700 font-medium">
        <RouterLink
          to="/"
          class="hover:text-purple-600 border-b-2 border-transparent hover:border-purple-600 transition"
        >
          Accueil
        </RouterLink>
        <RouterLink
          to="/sessions"
          class="hover:text-purple-600 border-b-2 border-transparent hover:border-purple-600 transition"
        >
          Sessions
        </RouterLink>
        <RouterLink
          to="/apropos"
          class="hover:text-purple-600 border-b-2 border-transparent hover:border-purple-600 transition"
        >
          À propos
        </RouterLink>
      </div>

      <button
        class="border border-gray-400 px-4 py-1 rounded bg-white text-gray-700 hover:bg-purple-600 hover:text-white transition"
      >
        Connexion avec Google
      </button>
    </nav>

    <!-- Contenu des vues -->
    <main class="p-6">
      <RouterView />
    </main>
  </div>
</template>

<script setup>
// rien de spécial ici
</script>

<style scoped>
/* Ajoutez des styles personnalisés ici si besoin */
</style>
