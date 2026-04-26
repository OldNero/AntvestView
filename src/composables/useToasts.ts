import { ref } from 'vue'

export interface Toast {
  id: string
  title: string
  message: string
  type: 'success' | 'alert' | 'info'
  duration?: number
}

const toasts = ref<Toast[]>([])

export function useToasts() {
  const addToast = (title: string, message: string, type: Toast['type'] = 'info', duration = 5000) => {
    const id = Math.random().toString(36).substring(2, 9)
    const toast: Toast = { id, title, message, type, duration }
    toasts.value.push(toast)

    if (duration > 0) {
      setTimeout(() => {
        removeToast(id)
      }, duration)
    }
    
    return id
  }

  const removeToast = (id: string) => {
    const index = toasts.value.findIndex(t => t.id === id)
    if (index !== -1) {
      toasts.value.splice(index, 1)
    }
  }

  return {
    toasts,
    addToast,
    removeToast
  }
}
