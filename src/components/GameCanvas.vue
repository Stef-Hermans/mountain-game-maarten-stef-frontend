<script setup>
import { onMounted, onBeforeUnmount, useTemplateRef } from 'vue'
import { createGame } from '../core/createGame.js'

const container = useTemplateRef('container')
let dispose

// The <div> only exists in the page once the component is mounted.
onMounted(() => {
  dispose = createGame(container.value)
})

onBeforeUnmount(() => dispose())
</script>

<template>
  <div ref="container"></div>
</template>
