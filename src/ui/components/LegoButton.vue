<script setup>
defineProps({
  color: { type: String, default: 'red' }
})
</script>

<template>
  <button type="button" class="lego-button" :style="{ '--brick': `var(--ui-${color})` }">
    <slot />
  </button>
</template>

<style scoped>
.lego-button {
  position: relative;
  width: 100%;
  margin-top: 10px; /* room for the studs, which stick out above the brick */
  padding: 18px 24px;
  border: 0;
  border-radius: 6px;
  background: var(--brick);
  /* The inner shadows shape the plastic edge, the hard outer shadow is the side of the brick. */
  box-shadow:
    inset 0 2px 0 rgb(255 255 255 / 35%),
    inset 0 -3px 0 rgb(0 0 0 / 15%),
    0 6px 0 color-mix(in srgb, var(--brick), black 35%);
  color: white;
  font: 1.25rem var(--ui-font);
  text-shadow: 0 2px 0 rgb(0 0 0 / 45%);
  cursor: pointer;
  transition: transform 0.08s, filter 0.08s;
}

/* Two studs on top of the brick. */
.lego-button::before,
.lego-button::after {
  content: '';
  position: absolute;
  bottom: 100%;
  width: 34px;
  height: 8px;
  border-radius: 4px 4px 0 0;
  background: var(--brick);
  box-shadow: inset 0 2px 0 rgb(255 255 255 / 35%);
}
.lego-button::before {
  left: 22%;
}
.lego-button::after {
  right: 22%;
}

.lego-button:hover {
  filter: brightness(1.1);
}
.lego-button:active {
  transform: translateY(4px);
}
.lego-button:focus-visible {
  outline: 3px solid var(--ui-ink);
  outline-offset: 8px;
}
</style>
