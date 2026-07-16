import { Link, useParams } from 'react-router-dom'
import { StageBadge, StatusBadge, TypeBadge } from '../components/Badges'
import { useStore } from '../data/store'

export function InspectorJobPage() {
  const { jobId } = useParams()
  const { jobs, getJobItems, getClientName, getRigName, submitItem } = useStore()
  const job = jobs.find((j) => j.id === jobId)
  const items = job ? getJobItems(job.id) : []

  if (!job) {
    return (
      <div className="page">
        <div className="card empty">Job não encontrado.</div>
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
        <div className="actions" style={{ marginTop: 0 }}>
          <Link className="btn secondary" to="/inspector">
            Voltar
          </Link>
          <Link className="btn" to={`/inspector/jobs/${job.id}/items/new`}>
            Novo item
          </Link>
        </div>
      </div>

      <div className="grid">
        {items.length === 0 && (
          <div className="card empty">Nenhum item. Crie o primeiro checklist/item deste Job.</div>
        )}
        {items.map((item) => (
          <div key={item.id} className="card">
            <div className="card-title">
              <div>
                <strong>{item.title}</strong>
                {item.qualityComment && (
                  <div className="note">Qualidade: {item.qualityComment}</div>
                )}
              </div>
              <StatusBadge status={item.status} />
            </div>
            <div className="actions">
              {(item.status === 'draft' || item.status === 'rejected') && (
                <>
                  <Link className="btn secondary" to={`/inspector/jobs/${job.id}/items/${item.id}`}>
                    Editar
                  </Link>
                  <button className="btn" type="button" onClick={() => submitItem(item.id)}>
                    Enviar para Qualidade
                  </button>
                </>
              )}
              {item.status === 'submitted' && (
                <span className="meta">Aguardando revisão da Qualidade</span>
              )}
              {item.status === 'approved' && <span className="meta">Item aprovado</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
