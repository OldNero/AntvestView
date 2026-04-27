<template>
  <div class="min-h-screen bg-background flex flex-col lg:flex-row overflow-hidden">
    <!-- Left Side: Cinematic Branding (Visible on LG up) -->
    <div class="hidden lg:flex lg:w-1/2 relative bg-[#050505] items-center justify-center p-12 overflow-hidden border-r border-white/5">
      <!-- Background Image -->
      <img 
        src="/auth_branding_bg_1777284051903.png" 
        class="absolute inset-0 h-full w-full object-cover opacity-40 mix-blend-luminosity" 
        alt="Branding Background"
      />
      
      <!-- Overlay Gradient -->
      <div class="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent"></div>
      
      <!-- Content -->
      <div class="relative z-10 max-w-lg space-y-12 animate-in fade-in slide-in-from-left-8 duration-1000">
        <div class="flex items-center gap-4">
          <img src="/ant-logo.svg" class="h-24 w-24 object-contain invert brightness-0" alt="Antvest Logo" />
        </div>
        
        <div class="space-y-4">
          <h1 class="text-6xl font-bold tracking-tighter text-white leading-tight">
            The Future of <span class="text-signal-green">Quantitative</span> Investing.
          </h1>
          <p class="text-xl text-white/60 font-light leading-relaxed">
            Access the Antvest Intelligence Terminal. Real-time alpha signals, multi-asset risk parity, and agentic portfolio orchestration.
          </p>
        </div>

        <div class="pt-8 flex items-center gap-8">
          <div v-for="stat in ['+24.2% Alpha', '0.85 Beta', '99.9% Uptime']" :key="stat" class="flex flex-col">
            <span class="text-white font-bold">{{ stat.split(' ')[0] }}</span>
            <span class="text-[10px] uppercase tracking-widest text-white/40">{{ stat.split(' ')[1] }}</span>
          </div>
        </div>
      </div>

      <!-- Animated Grain/Noise -->
      <div class="absolute inset-0 opacity-[0.03] pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')]"></div>
    </div>

    <!-- Right Side: Interactive Auth Form -->
    <div class="flex-1 flex items-center justify-center p-8 lg:p-24 relative">
      <!-- Mobile Logo -->
      <div class="absolute top-8 left-8 lg:hidden flex items-center gap-3">
        <div class="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
          <Shield class="h-4 w-4 text-on-dark" />
        </div>
        <span class="font-bold tracking-tight">Antvest</span>
      </div>

      <div class="w-full max-w-[400px] space-y-12 animate-in fade-in slide-in-from-right-8 duration-700">
        <div class="space-y-2">
          <h2 class="text-4xl font-bold tracking-tight text-text-primary">Welcome back</h2>
          <p class="text-text-secondary">Initialize your secure terminal session.</p>
        </div>

        <div class="space-y-6">
          <div class="space-y-2">
            <label class="block text-[10px] uppercase tracking-widest font-bold text-text-secondary">Identity / Username</label>
            <div class="relative group">
              <User class="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-text-secondary group-focus-within:text-primary transition-colors" />
              <input 
                v-model="username"
                type="text" 
                placeholder="Enter your unique alias"
                @keyup.enter="handleAuth"
                class="w-full rounded-xl bg-black/[0.03] border border-black/5 py-4 pl-12 pr-4 text-lg font-light focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all placeholder:opacity-30"
              />
            </div>
          </div>

          <div class="flex items-center gap-4 py-2">
            <div class="flex-1 h-px bg-black/5"></div>
            <span class="text-[10px] uppercase font-bold text-text-secondary opacity-30">Security Verification</span>
            <div class="flex-1 h-px bg-black/5"></div>
          </div>

          <button 
            @click="handleAuth"
            :disabled="!username || isSubmitting"
            class="w-full rounded-xl bg-primary py-4 text-sm font-bold text-on-dark transition-all hover:bg-primary/90 active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-xl shadow-primary/20"
          >
            <span v-if="!isSubmitting">Start Intelligence Session</span>
            <span v-else class="flex items-center gap-2">
              <span class="h-4 w-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></span>
              Synchronizing...
            </span>
            <ArrowRight v-if="!isSubmitting" class="h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </button>

          <button 
            @click="loginWithPasskey"
            class="w-full rounded-xl bg-black/5 border border-black/5 py-4 text-sm font-bold text-text-secondary transition-all hover:bg-black/10 flex items-center justify-center gap-2"
          >
            <Shield class="h-4 w-4" />
            Sign in with Biometrics
          </button>
        </div>

        <div class="pt-8 border-t border-black/5 flex items-center justify-between">
          <button class="text-[10px] uppercase font-bold text-text-secondary hover:text-primary transition-colors tracking-widest">
            Trouble signing in?
          </button>
          <button 
            @click="createPasskey"
            class="text-[10px] uppercase font-bold text-primary hover:underline transition-colors tracking-widest"
          >
            Create Access Key
          </button>
        </div>
      </div>

      <!-- Footer Info -->
      <div class="absolute bottom-8 text-[10px] uppercase tracking-[0.2em] text-text-secondary opacity-30 font-bold">
        Secure Access Node: 0x71A...4E9
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '../composables/useAuth'
import { useToasts } from '../composables/useToasts'
import { Shield, ArrowRight, User } from 'lucide-vue-next'

const { login } = useAuth()
const { addToast } = useToasts()
const router = useRouter()
const username = ref('')
const isSubmitting = ref(false)

const handleAuth = async () => {
  if (!username.value.trim()) return
  
  isSubmitting.value = true
  // Artificial delay for "institutional feel"
  await new Promise(resolve => setTimeout(resolve, 1200))
  
  login(username.value)
  router.push('/')
}

const createPasskey = async () => {
  if (!username.value.trim()) {
    addToast('Identification required', 'Enter a username first to associate with the Access Key.', 'warning')
    return
  }

  try {
    // Generate a random challenge (mock for frontend-only demo)
    const challenge = new Uint8Array(32);
    window.crypto.getRandomValues(challenge);

    // Create credential options
    const publicKeyCredentialCreationOptions: any = {
      challenge,
      rp: {
        name: "Antvest Intelligence",
        id: window.location.hostname === 'localhost' ? 'localhost' : window.location.hostname,
      },
      user: {
        id: new TextEncoder().encode(username.value),
        name: username.value,
        displayName: username.value,
      },
      pubKeyCredParams: [{ alg: -7, type: "public-key" }, { alg: -257, type: "public-key" }],
      authenticatorSelection: {
        authenticatorAttachment: "platform",
        userVerification: "required",
        residentKey: "required",
      },
      timeout: 60000,
      attestation: "direct"
    };

    const credential = await navigator.credentials.create({
      publicKey: publicKeyCredentialCreationOptions
    });

    if (credential) {
      addToast('Access Key Created', `Hardware-secured key generated for ${username.value}.`, 'success')
      // In a real app, we would send 'credential' to the server here.
    }
  } catch (err: any) {
    console.error("WebAuthn Error:", err);
    if (err.name !== 'NotAllowedError') {
      addToast('Vault Error', 'Could not initialize biometric hardware.', 'error')
    }
  }
}

const loginWithPasskey = async () => {
  try {
    isSubmitting.value = true
    
    // Generate a random challenge (mock for demo)
    const challenge = new Uint8Array(32);
    window.crypto.getRandomValues(challenge);

    const publicKeyCredentialRequestOptions: any = {
      challenge,
      rpId: window.location.hostname === 'localhost' ? 'localhost' : window.location.hostname,
      userVerification: "required",
      timeout: 60000,
    };

    const assertion = await navigator.credentials.get({
      publicKey: publicKeyCredentialRequestOptions
    });

    if (assertion) {
      addToast('Biometric Verified', 'Secure session initialized via Passkey.', 'success')
      // Simulate login with a generic "Passkey User" or the one stored in the credential
      login('Secure Node User')
      router.push('/')
    }
  } catch (err: any) {
    console.error("WebAuthn Login Error:", err);
    if (err.name !== 'NotAllowedError') {
      addToast('Auth Error', 'Could not verify biometric identity.', 'error')
    }
  } finally {
    isSubmitting.value = false
  }
}
</script>

