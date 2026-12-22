<script setup lang="ts">
import { useGameStore } from './stores/gameStore'
import LoginView from './components/LoginView.vue'
import LobbyView from './components/LobbyView.vue'
import GomokuBoardView from './components/GomokuBoardView.vue'
import ShopModal from './components/ShopModal.vue'
import RankModal from './components/RankModal.vue'
import ReplayModal from './components/ReplayModal.vue'

const store = useGameStore()
</script>

<template>
  <div class="app-root">
    <LoginView v-if="store.screen === 'login'" />
    <LobbyView v-else-if="store.screen === 'lobby'" />
    <GomokuBoardView v-else />

    <ShopModal v-if="store.activeModal === 'shop'" />
    <RankModal v-if="store.activeModal === 'rank'" />
    <ReplayModal v-if="store.activeModal === 'replay'" />

    <div v-if="store.toast" class="toast" :class="store.toastKind">{{ store.toast }}</div>
  </div>
</template>
