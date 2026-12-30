<script setup>
import GameCanvas from './components/GameCanvas.vue'
import ExampleMenu from './ui/ExampleMenu.vue'
</script>

<template>
  <!-- Menus, settings and player profiles live in src/ui and are layered on top of the game. -->
  <GameCanvas />
  <ExampleMenu />
</template>
