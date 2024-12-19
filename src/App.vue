<template>
  <div class="app">
    <header>
      <h1>{{ title }}</h1>
      <nav>
        <router-link to="/">Home</router-link> |
        <router-link to="/about">About</router-link>
      </nav>
    </header>
    <router-view></router-view>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const title = ref('My Bun + Vue App')
</script>

<style scoped>
.app {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

nav {
  padding: 20px 0;
}

nav a {
  margin: 0 10px;
  text-decoration: none;
  color: #42b883;
}

nav a.router-link-active {
  color: #35495e;
}
</style>