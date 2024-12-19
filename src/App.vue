<template>
  <nav class="nav-container">
    <RouterLink to="/" custom v-slot="{ navigate }">
      <button class="nav-button" @click="navigate">
        🏠 Home
      </button>
    </RouterLink>
    
    <RouterLink to="/about" custom v-slot="{ navigate }">
      <button class="nav-button" @click="navigate">
        ℹ️ About
      </button>
    </RouterLink>
    
    <RouterLink to="/protocol-builder" custom v-slot="{ navigate }">
      <button class="nav-button main-button" @click="navigate">
        🔧 Protocol Builder
      </button>
    </RouterLink>
  </nav>
  <RouterView />
</template>

<script setup>
import { RouterLink, RouterView } from 'vue-router'
</script>

<style>
.nav-container {
  padding: 20px;
  display: flex;
  gap: 12px;
  justify-content: center;
  background-color: #f5f5f5;
  border-bottom: 1px solid #e0e0e0;
}

.nav-button {
  padding: 10px 20px;
  border: none;
  border-radius: 8px;
  background-color: #ffffff;
  color: #333;
  font-size: 16px;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.nav-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0,0,0,0.15);
}

.main-button {
  background-color: #42b883;
  color: white;
}

.main-button:hover {
  background-color: #3aa876;
}
</style>