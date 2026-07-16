import { useNavigate } from 'react-router-dom'
import { useStore } from '../data/store'
import type { Role } from '../types'

const homeByRole: Record<Role, string> = {
  analyst: '/analyst',
  inspector: '/inspector',
  quality: '/quality',
  client: '/client',
}

export function LoginPage() {
  const { users, login, roleLabel } = useStore()
  const navigate = useNavigate()

  return (
    <div className="login-wrap">
      <div className="card login-card">
        <p className="banner-poc" style={{ display: 'inline-block', marginBottom: '0.8rem' }}>
          POC · KAEFER TestTorque
        </p>
        <h1>Inspeções offshore</h1>
        <p style={{ color: 'var(--muted)', margin: '0.6rem 0 0' }}>
          Escolha um perfil para demonstrar o fluxo: Analista abre o Job, Inspetor executa,
          Qualidade aprova item a item e Cliente visualiza.
        </p>
        <div className="role-grid">
          {users.map((u) => (
            <button
              key={u.id}
              type="button"
              className="role-btn"
              onClick={() => {
                login(u.id)
                navigate(homeByRole[u.role])
              }}
            >
              <strong>{u.name}</strong>
              <span>
                {roleLabel(u.role)}
                {u.clientId ? ' · acesso filtrado por cliente' : ''}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
