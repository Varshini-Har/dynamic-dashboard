import { storage } from '../storage/storage'

export type AuthUser = {
  id: string
  name: string
  email: string
  role: 'admin' | 'user'
}

type AuthState = { user: AuthUser } | { user: null }

const STORAGE_KEY = 'halleyx.auth'

const DEMO_USER: AuthUser = {
  id: 'u_admin',
  name: 'Admin',
  email: 'admin@halleyx.com',
  role: 'admin',
}

export const authApi = {
  getState(): AuthState {
    return storage.get<AuthState>(STORAGE_KEY) ?? { user: null }
  },
  signIn(email: string, password: string): AuthUser | null {
    const ok =
      email.trim().toLowerCase() === DEMO_USER.email &&
      password === 'Admin@123'
    if (!ok) return null
    storage.set<AuthState>(STORAGE_KEY, { user: DEMO_USER })
    return DEMO_USER
  },
  signOut() {
    storage.remove(STORAGE_KEY)
  },
}

