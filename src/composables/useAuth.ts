import { ref, onMounted } from 'vue'

export interface UserProfile {
  username: string
  fullName: string
  bio: string
  avatar: string
  preferences: {
    currency: string
    timezone: string
    theme: 'dark' | 'light' | 'system'
    compactView: boolean
  }
}

const user = ref<UserProfile | null>(null)
const isAuthenticated = ref(false)

export function useAuth() {
  const loadUser = () => {
    const saved = localStorage.getItem('antvest_user')
    if (saved) {
      user.value = JSON.parse(saved)
      isAuthenticated.value = true
    }
  }

  const login = (username: string) => {
    // For now, any username works
    const newUser: UserProfile = {
      username,
      fullName: username === 'BeyondNero' ? 'Warren Buffer' : username,
      bio: 'Institutional Analyst & Portfolio Manager',
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`,
      preferences: {
        currency: 'USD',
        timezone: 'America/New_York',
        theme: 'system',
        compactView: false
      }
    }
    user.value = newUser
    isAuthenticated.value = true
    localStorage.setItem('antvest_user', JSON.stringify(newUser))
  }

  const logout = () => {
    user.value = null
    isAuthenticated.value = false
    localStorage.removeItem('antvest_user')
  }

  const updateProfile = (updates: Partial<UserProfile>) => {
    if (user.value) {
      user.value = { ...user.value, ...updates }
      localStorage.setItem('antvest_user', JSON.stringify(user.value))
    }
  }

  onMounted(() => {
    loadUser()
  })

  return {
    user,
    isAuthenticated,
    login,
    logout,
    updateProfile
  }
}
