<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import LegoButton from './components/LegoButton.vue'
import { theme } from './theme.js'
import logo from './assets/lego-logo.webp'

const isOpen = ref(true)
const message = ref('')

function startLobby() {
  // Lobbies do not exist yet, so for now this goes straight to the game.
  message.value = ''
  isOpen.value = false
}

function findLobby() {
  message.value = 'Lobby search is coming soon.'
}

function onKeydown(event) {
  if (event.key !== 'Escape') return
  message.value = ''
  isOpen.value = !isOpen.value
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <div class="overlay" :class="{ dimmed: isOpen }" :style="theme">
    <Transition name="pop" appear>
      <section v-if="isOpen" class="panel" aria-label="Main menu">
        <img class="logo" :src="logo" alt="LEGO" />
        <h1>Climb your way up</h1>
        <div class="actions">
          <LegoButton color="green" @click="startLobby">
            Start Lobby
            <small>Host a new game</small>
          </LegoButton>
          <LegoButton color="blue" @click="findLobby">
            Find Lobby
            <small>Join your friends</small>
          </LegoButton>
        </div>
        <p class="message" aria-live="polite">{{ message }}</p>
        <p class="hint">Press <kbd>Esc</kbd> to open or close this menu</p>
      </section>
    </Transition>

    <div v-if="!isOpen" class="corner">
      <LegoButton @click="isOpen = true">Menu</LegoButton>
    </div>
  </div>
</template>

<style scoped>
/* Covers the whole screen but lets the mouse pass through, so the camera controls keep working. */
.overlay {
  position: fixed;
  inset: 0;
  display: grid;
  place-items: center;
  pointer-events: none;
  font-family: var(--ui-font);
  color: var(--ui-ink);
  transition: background-color 0.3s;
}
/* Darkens the game a little so the menu stands out. */
.dimmed {
  background-color: rgb(10 30 50 / 35%);
}
/* Only the visible UI catches the mouse again. */
.panel,
.corner {
  pointer-events: auto;
}

.panel {
  position: relative;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 32px;
  width: min(540px, 92vw);
  /* On low screens the panel scrolls instead of falling off the page. */
  max-height: 92vh;
  overflow-y: auto;
  padding: 48px 48px 32px;
  border: 4px solid var(--ui-ink);
  border-radius: 16px;
  background: var(--ui-white);
  box-shadow:
    0 10px 0 var(--ui-ink),
    0 24px 40px rgb(0 0 0 / 30%);
  text-align: center;
}

.logo {
  width: min(150px, 22vh);
  border-radius: 12px;
  box-shadow: 0 6px 0 rgb(0 0 0 / 25%);
}

h1 {
  margin: 0;
  font-size: 1.6rem;
  text-transform: uppercase;
}

.actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  width: 100%;
  margin-top: 8px;
}

small {
  display: block;
  margin-top: 8px;
  font-size: 0.75rem;
}

p {
  margin: 0;
}

/* Pulled towards the buttons, so the empty line does not leave a big hole. */
.message {
  min-height: 1.2em;
  margin-block: -12px;
}

.hint {
  font-size: 0.8rem;
  opacity: 0.7;
}

kbd {
  padding: 1px 6px;
  border: 1px solid currentColor;
  border-radius: 4px;
  font-family: inherit;
}

.corner {
  position: absolute;
  top: 16px;
  left: 16px;
  width: 140px;
}

.pop-enter-active,
.pop-leave-active {
  transition:
    opacity 0.2s,
    transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.pop-enter-from,
.pop-leave-to {
  opacity: 0;
  transform: scale(0.85);
}

@media (prefers-reduced-motion: reduce) {
  .pop-enter-active,
  .pop-leave-active {
    transition: none;
  }
}
</style>
