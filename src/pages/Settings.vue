<script setup lang="ts">
import { ref } from 'vue'
import SidebarNav from '../components/ui/SidebarNav.vue'
import { useAuth } from '../composables/useAuth'
import { User, Globe, Shield, Moon, Bell, Save, ChevronRight } from 'lucide-vue-next'


const { user, updateProfile } = useAuth()

const form = ref({
  fullName: user.value?.fullName || '',
  bio: user.value?.bio || '',
  currency: user.value?.preferences.currency || 'USD',
  timezone: user.value?.preferences.timezone || 'America/New_York'
})

const isSaving = ref(false)
const saveSuccess = ref(false)

const handleSave = async () => {
  isSaving.value = true
  await new Promise(resolve => setTimeout(resolve, 600))
  
  updateProfile({
    fullName: form.value.fullName,
    bio: form.value.bio,
    preferences: {
      ...user.value!.preferences,
      currency: form.value.currency,
      timezone: form.value.timezone
    }
  })
  
  isSaving.value = false
  saveSuccess.value = true
  setTimeout(() => saveSuccess.value = false, 3000)
}
</script>

<template>
  <div class="min-h-screen bg-background p-6">
    <div class="mx-auto flex max-w-[1720px] items-start gap-6">
      <SidebarNav />

      <main class="flex-1 space-y-6 overflow-hidden min-w-0">
        <div class="flex items-end justify-between">
          <div>
            <h1 class="text-3xl font-bold tracking-tight">System Settings</h1>
            <p class="mt-1 text-sm text-text-secondary">Configure your identity and terminal environment.</p>
          </div>
          <button 
            @click="handleSave"
            class="rounded-xl bg-primary px-6 py-3 text-sm font-bold text-on-dark transition-all hover:bg-primary/90 flex items-center gap-2"
          >
            <Save v-if="!isSaving" class="h-4 w-4" />
            <span v-else class="h-4 w-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></span>
            {{ isSaving ? 'Saving...' : 'Save Changes' }}
          </button>
        </div>

        <div v-if="saveSuccess" class="bg-signal-green/10 border border-signal-green/20 p-4 rounded-xl flex items-center gap-3 animate-fade-in">
          <div class="h-2 w-2 rounded-full bg-signal-green animate-pulse" />
          <span class="text-xs font-bold text-signal-green uppercase tracking-widest">Configuration updated successfully</span>
        </div>

        <div class="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <!-- Identity Section -->
          <div class="lg:col-span-2 space-y-6">
            <div class="panel p-8">
              <div class="flex items-center gap-3 mb-8">
                <div class="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary">
                  <User class="h-5 w-5" />
                </div>
                <h2 class="text-lg font-semibold tracking-tight">Analyst Identity</h2>
              </div>

              <div class="grid gap-8 md:grid-cols-2">
                <div class="space-y-6">
                  <div>
                    <label class="block text-[10px] uppercase tracking-widest text-text-secondary mb-2">Display Name</label>
                    <input 
                      v-model="form.fullName"
                      type="text" 
                      class="w-full rounded-lg bg-black/5 p-4 text-sm focus:outline-none focus:ring-1 focus:ring-primary/20 transition-all"
                    />
                  </div>
                  <div>
                    <label class="block text-[10px] uppercase tracking-widest text-text-secondary mb-2">Professional Bio</label>
                    <textarea 
                      v-model="form.bio"
                      rows="4"
                      class="w-full rounded-lg bg-black/5 p-4 text-sm focus:outline-none focus:ring-1 focus:ring-primary/20 transition-all resize-none"
                    ></textarea>
                  </div>
                </div>

                <div class="flex flex-col items-center justify-center p-8 rounded-2xl bg-black/[0.02] border border-dashed border-black/10">
                  <img :src="user?.avatar" class="h-24 w-24 rounded-full bg-white shadow-lg mb-4" />
                  <div class="text-xs font-bold text-primary">Change Avatar</div>
                  <p class="text-[10px] text-text-secondary mt-1">Generated via institutional alias</p>
                </div>
              </div>
            </div>

            <!-- Preferences -->
            <div class="panel p-8">
              <div class="flex items-center gap-3 mb-8">
                <div class="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary">
                  <Globe class="h-5 w-5" />
                </div>
                <h2 class="text-lg font-semibold tracking-tight">Regional & Display</h2>
              </div>

              <div class="grid gap-8 md:grid-cols-2">
                <div>
                  <label class="block text-[10px] uppercase tracking-widest text-text-secondary mb-2">Base Currency</label>
                  <select 
                    v-model="form.currency"
                    class="w-full rounded-lg bg-surface-secondary p-4 text-sm focus:outline-none appearance-none"
                  >
                    <option value="USD" class="bg-surface text-text-primary">USD - US Dollar</option>
                    <option value="EUR" class="bg-surface text-text-primary">EUR - Euro</option>
                    <option value="GBP" class="bg-surface text-text-primary">GBP - British Pound</option>
                  </select>
                </div>
                <div>
                  <label class="block text-[10px] uppercase tracking-widest text-text-secondary mb-2">Market Timezone</label>
                  <select 
                    v-model="form.timezone"
                    class="w-full rounded-lg bg-surface-secondary p-4 text-sm focus:outline-none appearance-none"
                  >
                    <option value="America/New_York" class="bg-surface text-text-primary">New York (EST)</option>
                    <option value="Europe/London" class="bg-surface text-text-primary">London (GMT)</option>
                    <option value="Asia/Tokyo" class="bg-surface text-text-primary">Tokyo (JST)</option>
                  </select>
                </div>
              </div>

              </div>
            </div>

          <!-- Sidebar Info -->
          <div class="space-y-6">
            <div class="panel p-6 bg-black/[0.02]">
              <h3 class="text-[10px] uppercase tracking-widest text-text-secondary mb-4">Security Tier</h3>
              <div class="flex items-center gap-3 mb-6">
                <div class="h-10 w-10 rounded-full bg-signal-green/10 flex items-center justify-center text-signal-green">
                  <Shield class="h-5 w-5" />
                </div>
                <div>
                  <div class="text-sm font-bold">L3 Analyst Access</div>
                  <div class="text-[10px] text-signal-green font-bold uppercase">Verified session</div>
                </div>
              </div>
              <p class="text-xs text-text-secondary leading-relaxed">
                Your session is locked to this browser's local store. No sensitive data is synchronized to external clouds.
              </p>
            </div>

            <div class="panel p-6 space-y-1">
              <button class="w-full flex items-center justify-between p-3 rounded-lg hover:bg-black/5 transition-all group">
                <div class="flex items-center gap-3">
                  <Bell class="h-4 w-4 text-text-secondary" />
                  <span class="text-sm">Notifications</span>
                </div>
                <ChevronRight class="h-4 w-4 text-text-secondary opacity-40 group-hover:opacity-100" />
              </button>
              <button class="w-full flex items-center justify-between p-3 rounded-lg hover:bg-black/5 transition-all group">
                <div class="flex items-center gap-3">
                  <Moon class="h-4 w-4 text-text-secondary" />
                  <span class="text-sm">Appearance</span>
                </div>
                <ChevronRight class="h-4 w-4 text-text-secondary opacity-40 group-hover:opacity-100" />
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  </div>
</template>
