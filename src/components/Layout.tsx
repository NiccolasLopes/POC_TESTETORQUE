import { Link, Outlet, useNavigate } from 'react-router-dom'
import { useStore } from '../data/store'

export function AppLayout() {
  const { user, logout, roleLabel } = useStore()
  const navigate = useNavigate()

  if (!user) return <Outlet />

  return (
    <div className="app-shell">
      <header className="topbar">
        <Link to="/" className="brand">
          <strong>Teste Torque</strong>
          <span>POC Inspeções</span>
        </Link>
        <div className="topbar-actions">
          <span className="banner-poc">Demonstração · sem offline</span>
          <div className="user-chip">
            <strong>{user.name}</strong>
            <small>{roleLabel(user.role)}</small>
          </div>
          <button
            className="btn secondary"
            type="button"
            onClick={() => {
              logout()
              navigate('/')
            }}
          >
            Trocar perfil
          </button>
        </div>
      </header>
      <Outlet />
    </div>
  )
}
