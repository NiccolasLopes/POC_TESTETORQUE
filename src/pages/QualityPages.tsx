import { useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { StatusBadge, TypeBadge } from '../components/Badges'
import { useStore } from '../data/store'

export function QualityHome() {
  const { items, jobs, getClientName, getRigName } = useStore()
  const queue = items.filter((i) => i.status === 'submitted')

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Fila da Qualidade</h1>
          <p>Aprovação item a item. Cada item precisa ser revisado individualmente.</p>
        </div>
      </div>

      <div className="grid grid-3" style={{ marginBottom: '1rem' }}>
        <div className="card stat">
          <div className="meta">Aguardando</div>
          <div className="value">{queue.length}</div>
        </div>
        <div className="card stat">
          <div className="meta">Aprovados</div>
          <div className="value">{items.filter((i) => i.status === 'approved').length}</div>
        </div>
        <div className="card stat">
          <div className="meta">Reprovados</div>
          <div className="value">{items.filter((i) => i.status === 'rejected').length}</div>
        </div>
      </div>

      <div className="grid">
        {queue.length === 0 && (
          <div className="card empty">Nenhum item aguardando revisão no momento.</div>
        )}
        {queue.map((item) => {
          const job = jobs.find((j) => j.id === item.jobId)
          if (!job) return null
          return (
            <Link key={item.id} to={`/quality/items/${item.id}`} className="card clickable">
              <div className="card-title">
                <div>
                  <strong>{item.title}</strong>
                  <div className="meta" style={{ marginTop: 6 }}>
                    <span className="mono">{job.number}</span>
                    <span>{getClientName(job.clientId)}</span>
                    <span>{getRigName(job.rigId)}</span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                  <TypeBadge type={job.type} />
                  <StatusBadge status={item.status} />
                </div>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}

export function QualityReviewPage() {
  const { itemId } = useParams()
  const { items, jobs, getUserName, reviewItem } = useStore()
  const item = items.find((i) => i.id === itemId)
  const job = item ? jobs.find((j) => j.id === item.jobId) : undefined
  const [comment, setComment] = useState('')

  if (!item || !job) {
    return (
      <div className="page">
        <div className="card empty">Item não encontrado.</div>
      </div>
    )
  }

  function decide(decision: 'approved' | 'rejected') {
    reviewItem(item!.id, decision, comment || (decision === 'approved' ? 'Aprovado' : 'Reprovado'))
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
            <TypeBadge type={job.type} />
            <StatusBadge status={item.status} />
          </div>
          <h1>Revisão do item</h1>
          <p>
            {item.title} · Inspetor: {getUserName(item.inspectorId)} · Job {job.number}
          </p>
        </div>
        <Link className="btn secondary" to="/quality">
          Voltar à fila
        </Link>
      </div>

      <div className="split">
        <div className="card">
          <h2 style={{ marginBottom: 12 }}>Dados preenchidos</h2>
          <ItemPreview item={item} />
        </div>

        <div className="card">
          <h2 style={{ marginBottom: 12 }}>Decisão da Qualidade</h2>
          {item.status === 'submitted' ? (
            <form
              className="form"
              onSubmit={(e: FormEvent) => {
                e.preventDefault()
              }}
            >
              <label className="field">
                Comentário
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Opcional para aprovar; recomendado ao reprovar"
                />
              </label>
              <div className="actions">
                <button className="btn" type="button" onClick={() => decide('approved')}>
                  Aprovar item
                </button>
                <button className="btn danger" type="button" onClick={() => decide('rejected')}>
                  Reprovar item
                </button>
              </div>
              <div className="note">
                Aprovação é por item. O Job só conclui quando todos os itens estiverem aprovados.
              </div>
            </form>
          ) : (
            <div>
              <StatusBadge status={item.status} />
              {item.qualityComment && <div className="note">{item.qualityComment}</div>}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function ItemPreview({ item }: { item: import('../types').InspectionItem }) {
  if (item.drops) {
    const d = item.drops
    return (
      <div className="meta" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 8 }}>
        <div>Tipo: {d.itemType}</div>
        <div>Ref: {d.refNumber}</div>
        <div>
          Local: {d.zone} / {d.location}
        </div>
        <div>Primary: {d.primaryRetention}</div>
        <div>Secondary: {d.secondaryRetention}</div>
        <div>Safety: {d.safetySecurity}</div>
      </div>
    )
  }
  if (item.lgi) {
    const l = item.lgi
    return (
      <div className="meta" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 8 }}>
        <div>
          {l.inspectionKind} · {l.itemType}
        </div>
        <div>{l.description}</div>
        <div>
          SN {l.serialNumber} · {l.manufacturer}
        </div>
        <div>
          SWL {l.swl} {l.unit} · {l.standard}
        </div>
        <div>
          Next exam: {l.nextExam} ({l.nextExamDate || '—'})
        </div>
      </div>
    )
  }
  if (item.lsa) {
    return (
      <div>
        <div className="meta" style={{ marginBottom: 10 }}>
          {item.lsa.equipment} · {item.lsa.inspectionPeriod}
        </div>
        <div className="checklist">
          {item.lsa.results.map((r) => (
            <div key={r.code} className="checklist-row">
              <strong className="mono">{r.code}</strong>
              <span>{r.description}</span>
              <StatusBadge
                status={r.result === 'OK' ? 'approved' : r.result === 'N.OK' ? 'rejected' : 'draft'}
              />
            </div>
          ))}
        </div>
      </div>
    )
  }
  if (item.wc) {
    const w = item.wc
    return (
      <div className="meta" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 8 }}>
        <div>
          {w.equipment} · {w.manufacturer} {w.model}
        </div>
        <div>SN {w.serialNumber}</div>
        <div>
          Work {w.workLoad} / Test {w.testLoad}
        </div>
        <div>{w.referenceNorm}</div>
        <div>Resultado: {w.result}</div>
      </div>
    )
  }
  return <div className="empty">Sem detalhes.</div>
}
