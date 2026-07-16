import { Link, useParams } from 'react-router-dom'
import { StageBadge, StatusBadge, TypeBadge } from '../components/Badges'
import { useStore } from '../data/store'

export function ClientHome() {
  const { user, jobs, items, getRigName } = useStore()
  const visible = jobs.filter((j) => {
    if (!user?.clientId || j.clientId !== user.clientId) return false
    if (j.stage === 'completed') return true
    return j.clientCanAccessOngoing
  })

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Portal do Cliente</h1>
          <p>Visualização das inspeções do seu contrato. Somente leitura.</p>
        </div>
      </div>

      <div className="grid">
        {visible.length === 0 && (
          <div className="card empty">Nenhum job disponível para visualização.</div>
        )}
        {visible.map((job) => {
          const jobItems = items.filter((i) => i.jobId === job.id)
          return (
            <Link key={job.id} to={`/client/jobs/${job.id}`} className="card clickable">
              <div className="card-title">
                <div>
                  <strong className="mono">{job.number}</strong>
                  <div style={{ marginTop: 4 }}>{job.description}</div>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                  <TypeBadge type={job.type} />
                  <StageBadge stage={job.stage} />
                </div>
              </div>
              <div className="meta">
                <span>{getRigName(job.rigId)}</span>
                <span>
                  {jobItems.filter((i) => i.status === 'approved').length}/{jobItems.length} itens
                  aprovados
                </span>
                {!job.clientCanAccessOngoing && job.stage !== 'completed' && (
                  <span>acesso liberado só ao concluir</span>
                )}
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}

export function ClientJobPage() {
  const { jobId } = useParams()
  const { jobs, getJobItems, getClientName, getRigName, getUserName, user } = useStore()
  const job = jobs.find((j) => j.id === jobId)
  const items = job ? getJobItems(job.id) : []

  if (!job || user?.clientId !== job.clientId) {
    return (
      <div className="page">
        <div className="card empty">Job indisponível.</div>
        <Link className="btn secondary" to="/client" style={{ marginTop: 12 }}>
          Voltar
        </Link>
      </div>
    )
  }

  if (!job.clientCanAccessOngoing && job.stage !== 'completed') {
    return (
      <div className="page">
        <div className="card empty">
          Este job ainda não libera acesso ao cliente enquanto estiver em andamento.
        </div>
        <Link className="btn secondary" to="/client" style={{ marginTop: 12 }}>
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
          <p>
            {job.description} · {getClientName(job.clientId)} · {getRigName(job.rigId)}
          </p>
        </div>
        <Link className="btn secondary" to="/client">
          Voltar
        </Link>
      </div>

      <div className="card">
        <h2 style={{ marginBottom: 12 }}>Itens</h2>
        <table className="table">
          <thead>
            <tr>
              <th>Item</th>
              <th>Inspetor</th>
              <th>Status</th>
              <th>Comentário QC</th>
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
                <td>{item.qualityComment || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
