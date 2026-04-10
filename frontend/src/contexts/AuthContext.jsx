import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => {
    const stored = localStorage.getItem('sparkl_auth')
    return stored ? JSON.parse(stored) : null
  })

  useEffect(() => {
    if (auth) {
      localStorage.setItem('sparkl_auth', JSON.stringify(auth))
    } else {
      localStorage.removeItem('sparkl_auth')
    }
  }, [auth])

  const login = (data) => {
    // data: { access, refresh, user, role }
    setAuth(data)
  }

  const logout = () => {
    setAuth(null)
  }

  return (
    <AuthContext.Provider value={{ auth, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
