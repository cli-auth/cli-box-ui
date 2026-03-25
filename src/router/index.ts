import { createRouter, createWebHistory } from 'vue-router'
import { useSessionStore } from '@/stores/session'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/LoginView.vue'),
      meta: { guest: true },
    },
    {
      path: '/bootstrap',
      name: 'bootstrap',
      component: () => import('@/views/BootstrapView.vue'),
      meta: { guest: true },
    },
    {
      path: '/',
      component: () => import('@/components/AppShell.vue'),
      meta: { requiresAuth: true },
      children: [
        {
          path: '',
          name: 'overview',
          component: () => import('@/views/OverviewView.vue'),
        },
        {
          path: 'pairing',
          name: 'pairing',
          component: () => import('@/views/PairingView.vue'),
        },
        {
          path: 'policies',
          name: 'policies',
          component: () => import('@/views/PoliciesView.vue'),
        },
        {
          path: 'events',
          name: 'events',
          component: () => import('@/views/EventsView.vue'),
        },
        {
          path: 'settings',
          name: 'settings',
          component: () => import('@/views/SettingsView.vue'),
        },
      ],
    },
  ],
})

router.beforeEach(async (to) => {
  const session = useSessionStore()
  await session.restore()

  if (session.bootstrapNeeded && to.name !== 'bootstrap') {
    return { name: 'bootstrap' }
  }

  if (to.meta.requiresAuth && !session.authenticated) {
    return { name: 'login' }
  }

  if (to.meta.guest && session.authenticated) {
    return { name: 'overview' }
  }

  if (!session.bootstrapNeeded && to.name === 'bootstrap') {
    return { name: 'login' }
  }
})

export default router
