import React, { createContext, useContext, useMemo, useState } from 'react'
import { authApi, type AuthUser } from './auth'

type AuthContextValue = {
  user: AuthUser | null
  signIn: (email: string, password: string) => Promise<AuthUser | null>
  signOut: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(authApi.getState().user)

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      async signIn(email, password) {
        const u = authApi.signIn(email, password)
        setUser(u)
        return u
      },
      signOut() {
        authApi.signOut()
        setUser(null)
      },
    }),
    [user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

