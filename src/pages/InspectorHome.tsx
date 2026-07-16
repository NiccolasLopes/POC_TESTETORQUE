import { Link } from 'react-router-dom'
import { StageBadge, TypeBadge } from '../components/Badges'
import { useStore } from '../data/store'

export function InspectorHome() {
  const { user, jobs, items, getClientName, getRigName } = useStore()
  const myJobs = jobs.filter((j) => user && j.inspectorIds.includes(user.id))

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Jobs do Inspetor</h1>
          <p>Execute itens no campo e envie para a Qualidade aprovar item a item.</p>
        </div>
      </div>

      <div className="grid">
        {myJobs.length === 0 && <div className="card empty">Nenhum job atribuído.</div>}
        {myJobs.map((job) => {
          const jobItems = items.filter((i) => i.jobId === job.id)
          const drafts = jobItems.filter((i) => i.status === 'draft').length
          return (
            <Link key={job.id} to={`/inspector/jobs/${job.id}`} className="card clickable">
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
                <span>{jobItems.length} itens</span>
                <span>{drafts} em rascunho</span>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
