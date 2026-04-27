import { createRouter, createWebHistory } from 'vue-router'
import Index from '../pages/Index.vue'
import AssetDetail from '../pages/AssetDetail.vue'
import AlertsHub from '../pages/AlertsHub.vue'
import PortfolioHub from '../pages/PortfolioHub.vue'
import Auth from '../pages/Auth.vue'
import Settings from '../pages/Settings.vue'
import MarketScreener from '../pages/MarketScreener.vue'
import Tendencies from '../pages/Tendencies.vue'
import Calendar from '../pages/Calendar.vue'
import { useAuth } from '../composables/useAuth'



const routes = [
  {
    path: '/',
    name: 'Dashboard',
    component: Index
  },
  {
    path: '/asset/:symbol',
    name: 'AssetDetail',
    component: AssetDetail,
    props: true
  },
  {
    path: '/alerts',
    name: 'Alerts',
    component: AlertsHub
  },
  {
    path: '/analysis',
    name: 'Portfolio',
    component: PortfolioHub
  },
  {
    path: '/auth',
    name: 'Auth',
    component: Auth
  },
  {
    path: '/settings',
    name: 'Settings',
    component: Settings
  },
  {
    path: '/markets',
    name: 'Markets',
    component: MarketScreener
  },
  {
    path: '/tendencies',
    name: 'Tendencies',
    component: Tendencies
  },
  {
    path: '/calendar',
    name: 'Calendar',
    component: Calendar
  },
  {
    path: '/strategy',
    name: 'Strategy',
    component: () => import('../pages/Strategy.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, _from, next) => {
  const { isAuthenticated } = useAuth()
  
  if (to.name !== 'Auth' && !isAuthenticated.value) {
    // Check localStorage directly because ref might not be hydrated yet
    const saved = localStorage.getItem('antvest_user')
    if (!saved) {
      next({ name: 'Auth' })
    } else {
      next()
    }
  } else if (to.name === 'Auth' && isAuthenticated.value) {
    next({ name: 'Dashboard' })
  } else {
    next()
  }
})

export default router

