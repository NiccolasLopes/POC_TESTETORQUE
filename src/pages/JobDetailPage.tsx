import { Link, useParams } from 'react-router-dom'
import { StageBadge, StatusBadge, TypeBadge } from '../components/Badges'
import { useStore } from '../data/store'

export function JobDetailPage({ backTo }: { backTo: string }) {
  const { jobId } = useParams()
  const { jobs, getJobItems, getClientName, getRigName, getUserName } = useStore()
  const job = jobs.find((j) => j.id === jobId)
  const items = job ? getJobItems(job.id) : []

  if (!job) {
    return (
      <div className="page">
        <div className="card empty">Job não encontrado.</div>
        <Link className="btn secondary" to={backTo} style={{ marginTop: 12 }}>
          Voltar
        </Link>
      </div>
    )
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
            <TypeBadge type={job.type} />
            <StageBadge stage={job.stage} />
          </div>
          <h1 className="mono">{job.number}</h1>
          <p>{job.description}</p>
        </div>
        <Link className="btn secondary" to={backTo}>
          Voltar
        </Link>
      </div>

      <div className="grid grid-3" style={{ marginBottom: '1rem' }}>
        <div className="card">
          <div className="meta">Cliente</div>
          <strong>{getClientName(job.clientId)}</strong>
        </div>
        <div className="card">
          <div className="meta">Rig</div>
          <strong>{getRigName(job.rigId)}</strong>
        </div>
        <div className="card">
          <div className="meta">Inspetores</div>
          <strong>{job.inspectorIds.map(getUserName).join(', ') || '—'}</strong>
        </div>
      </div>

      <div className="card">
        <div className="card-title">
          <h2>Itens da inspeção</h2>
          <span className="meta">
            {items.filter((i) => i.status === 'approved').length}/{items.length} aprovados
          </span>
        </div>
        {items.length === 0 ? (
          <div className="empty">Nenhum item ainda.</div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Inspetor</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td>{item.title}</td>
                  <td>{getUserName(item.inspectorId)}</td>
                  <td>
                    <StatusBadge status={item.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
