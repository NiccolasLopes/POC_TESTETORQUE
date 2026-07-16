import { Link } from 'react-router-dom'
import { StageBadge, TypeBadge } from '../components/Badges'
import { useStore } from '../data/store'

export function AnalystHome() {
  const { jobs, items, getClientName, getRigName } = useStore()

  const stats = {
    total: jobs.length,
    inspection: jobs.filter((j) => j.stage === 'in_inspection').length,
    quality: jobs.filter((j) => j.stage === 'quality_review').length,
    done: jobs.filter((j) => j.stage === 'completed').length,
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Painel do Analista</h1>
          <p>Abra projetos (Jobs) e atribua inspetores para DROPS, LSA, W&C ou LGI.</p>
        </div>
        <Link className="btn" to="/analyst/jobs/new">
          Novo Job
        </Link>
      </div>

      <div className="grid grid-4" style={{ marginBottom: '1rem' }}>
        <div className="card stat">
          <div className="meta">Jobs</div>
          <div className="value">{stats.total}</div>
        </div>
        <div className="card stat">
          <div className="meta">Em inspeção</div>
          <div className="value">{stats.inspection}</div>
        </div>
        <div className="card stat">
          <div className="meta">Em qualidade</div>
          <div className="value">{stats.quality}</div>
        </div>
        <div className="card stat">
          <div className="meta">Concluídos</div>
          <div className="value">{stats.done}</div>
        </div>
      </div>

      <div className="grid">
        {jobs.map((job) => {
          const jobItems = items.filter((i) => i.jobId === job.id)
          return (
            <Link key={job.id} to={`/analyst/jobs/${job.id}`} className="card clickable">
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
                <span>{getClientName(job.clientId)}</span>
                <span>{getRigName(job.rigId)}</span>
                <span>
                  {jobItems.filter((i) => i.status === 'approved').length}/{jobItems.length} itens
                  aprovados
                </span>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
