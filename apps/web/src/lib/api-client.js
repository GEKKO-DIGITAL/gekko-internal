import axios    from 'axios'
import { auth } from './firebase.js'

export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
})

// Auto-attach Firebase ID token to every request
apiClient.interceptors.request.use(async (config) => {
  const token = await auth.currentUser?.getIdToken(/* forceRefresh */ true)
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Normalize API errors
apiClient.interceptors.response.use(
  (res) => res,
  (err) => {
    const message = err.response?.data?.error?.message ?? err.message
    return Promise.reject(new Error(message))
  }
)
