<template>
  <div class="max-w-3xl mx-auto mt-10 p-6 bg-white shadow-md rounded">
    <PageHeader titleClass="text-3xl font-bold text-purple-600">
      À propos de Attendo
    </PageHeader>

    <p class="text-gray-700 text-lg leading-relaxed">
      Attendo est une application web développée dans le cadre du cours 4WEB3 à l'ESI. Son objectif
      est de permettre aux étudiants de s'authentifier via Google (Supabase) et de gérer la
      consultation de sessions pédagogiques.
    </p>

    <div class="mt-4 text-gray-600">
      Ce projet met en pratique :
      <ul class="list-disc list-inside mt-2 text-gray-700">
        <li>Vue.js avec Vue Router</li>
        <li>Authentification OAuth via Supabase</li>
        <li>Utilisation de Tailwind CSS pour le style</li>
        <li>Gestion conditionnelle des routes et affichages</li>
      </ul>
    </div>

    <p class="mt-6 text-sm text-gray-500 italic">Réalisé par Daoud El Khamlichi – g58814</p>
  </div>
</template>

<script>
import PageHeader from '@/components/PageHeader.vue'

export default {
  name: 'Apropos',
  components: {
    PageHeader
  }
}
</script>
