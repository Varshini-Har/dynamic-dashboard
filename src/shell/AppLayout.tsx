import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../auth/AuthContext'
import { LanguageSwitcher } from './LanguageSwitcher'

export function AppLayout() {
  const { t } = useTranslation()
  const { signOut } = useAuth()
  const nav = useNavigate()

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar__left">
          <div className="brand">{t('appName')}</div>
          <nav className="nav">
            <NavLink to="/dashboard" className="nav__link">
              {t('nav.dashboard')}
            </NavLink>
            <NavLink to="/orders" className="nav__link">
              {t('nav.orders')}
            </NavLink>
          </nav>
        </div>
        <div className="topbar__right">
          <LanguageSwitcher />
          <button
            className="btn btn--ghost"
            onClick={() => {
              signOut()
              nav('/login')
            }}
          >
            {t('nav.logout')}
          </button>
        </div>
      </header>
      <main className="content">
        <Outlet />
      </main>
    </div>
  )
}

