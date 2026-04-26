<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '../composables/useAuth'
import { Shield, ArrowRight, User } from 'lucide-vue-next'

const { login } = useAuth()
const router = useRouter()
const username = ref('')
const isSubmitting = ref(false)

const handleAuth = async () => {
  if (!username.value.trim()) return
  
  isSubmitting.value = true
  // Artificial delay for "institutional feel"
  await new Promise(resolve => setTimeout(resolve, 800))
  
  login(username.value)
  router.push('/')
}
</script>

<template>
  <div class="min-h-screen bg-background flex items-center justify-center p-6 relative overflow-hidden">
    <!-- Background Decor -->
    <div class="absolute -top-24 -left-24 h-96 w-96 rounded-full bg-primary/10 blur-3xl animate-pulse"></div>
    <div class="absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-signal-green/10 blur-3xl"></div>

    <div class="w-full max-w-md relative z-10">
      <div class="text-center mb-12">
        <div class="mb-6 flex justify-center">
          <img src="/ant-logo.svg" class="h-16 w-16 opacity-90 brightness-0" alt="Antvest Logo" />
        </div>
        <h1 class="text-3xl font-bold tracking-tight text-text-primary">Antvest Intelligence</h1>
        <p class="text-text-secondary mt-2">Access your institutional portfolio terminal</p>
      </div>

      <div class="panel p-8 backdrop-blur-xl bg-white/[0.02]">
        <div class="space-y-6">
          <div>
            <label class="block text-[10px] uppercase tracking-widest text-text-secondary mb-2">Username</label>
            <div class="relative group">
              <User class="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-text-secondary group-focus-within:text-primary transition-colors" />
              <input 
                v-model="username"
                type="text" 
                placeholder="Enter your alias"
                @keyup.enter="handleAuth"
                class="w-full rounded-xl bg-black/5 py-4 pl-12 pr-4 text-lg font-light focus:outline-none focus:ring-1 focus:ring-primary/20 transition-all"
              />
            </div>
          </div>

          <button 
            @click="handleAuth"
            :disabled="!username || isSubmitting"
            class="w-full rounded-xl bg-primary py-4 text-sm font-bold text-on-dark transition-all hover:bg-primary/90 active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed group"
          >
            <span v-if="!isSubmitting">Initialize Session</span>
            <span v-else class="flex items-center gap-2">
              <span class="h-4 w-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></span>
              Authenticating...
            </span>
            <ArrowRight v-if="!isSubmitting" class="h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        <div class="mt-8 flex items-center gap-3 p-4 rounded-xl bg-primary/5 border border-primary/10">
          <Shield class="h-5 w-5 text-primary shrink-0" />
          <p class="text-[11px] leading-tight text-text-secondary">
            Your terminal session is secured with local-first encryption. No private keys are transmitted.
          </p>
        </div>
      </div>

      <div class="mt-8 text-center">
        <p class="text-xs text-text-secondary opacity-60">
          Advanced Agentic Coding Ecosystem • 2026
        </p>
      </div>
    </div>
  </div>
</template>
