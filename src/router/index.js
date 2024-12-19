// src/router/index.js
import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/Home.vue'
import About from '../views/About.vue'
import ProtocolBuilder from '../components/ProtocolBuilder.vue'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: Home
  },
  {
    path: '/about',
    name: 'About',
    component: About
  },
  {
    path: '/protocol-builder',
    name: 'ProtocolBuilder',
    component: ProtocolBuilder
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router