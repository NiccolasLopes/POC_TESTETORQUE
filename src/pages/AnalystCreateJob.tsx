import { useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../data/store'
import type { InspectionType } from '../types'

export function AnalystCreateJob() {
  const { clients, rigs, users, createJob } = useStore()
  const navigate = useNavigate()
  const inspectors = users.filter((u) => u.role === 'inspector')

  const [clientId, setClientId] = useState(clients[0]?.id ?? '')
  const clientRigs = useMemo(() => rigs.filter((r) => r.clientId === clientId), [rigs, clientId])

  const [form, setForm] = useState({
    number: `#${Math.floor(1000 + Math.random() * 9000)}-26`,
    description: '',
    type: 'DROPS' as InspectionType,
    rigId: clientRigs[0]?.id ?? '',
    poNumber: '',
    inspectionDate: new Date().toISOString().slice(0, 10),
    nextInspection: '',
    clientCanAccessOngoing: true,
    inspectorId: inspectors[0]?.id ?? '',
  })

  function onClientChange(next: string) {
    setClientId(next)
    const firstRig = rigs.find((r) => r.clientId === next)
    setForm((f) => ({ ...f, rigId: firstRig?.id ?? '' }))
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    const job = createJob({
      number: form.number,
      description: form.description || `Job ${form.type}`,
      type: form.type,
      clientId,
      rigId: form.rigId,
      poNumber: form.poNumber || undefined,
      inspectionDate: form.inspectionDate,
      nextInspection: form.nextInspection || form.inspectionDate,
      clientCanAccessOngoing: form.clientCanAccessOngoing,
      inspectorIds: form.inspectorId ? [form.inspectorId] : [],
    })
    navigate(`/analyst/jobs/${job.id}`)
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Novo Job</h1>
          <p>Campos no mesmo espírito do sistema atual: metadados + atribuição de inspetor.</p>
        </div>
        <Link className="btn secondary" to="/analyst">
          Voltar
        </Link>
      </div>

      <form className="card form" onSubmit={onSubmit}>
        <div className="form-row">
          <label className="field">
            Job Number
            <input
              required
              value={form.number}
              onChange={(e) => setForm({ ...form, number: e.target.value })}
            />
          </label>
          <label className="field">
            Tipo de inspeção
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value as InspectionType })}
            >
              <option value="DROPS">DROPS</option>
              <option value="LSA">LSA</option>
              <option value="W&C">W&C</option>
              <option value="LGI">LGI</option>
            </select>
          </label>
        </div>

        <label className="field">
          Job Description
          <input
            required
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Ex.: Survey DROPS — zonas de guindastes"
          />
        </label>

        <div className="form-row">
          <label className="field">
            Inspection Date
            <input
              type="date"
              required
              value={form.inspectionDate}
              onChange={(e) => setForm({ ...form, inspectionDate: e.target.value })}
            />
          </label>
          <label className="field">
            Next Inspection
            <input
              type="date"
              value={form.nextInspection}
              onChange={(e) => setForm({ ...form, nextInspection: e.target.value })}
            />
          </label>
        </div>

        <div className="form-row">
          <label className="field">
            Client
            <select value={clientId} onChange={(e) => onClientChange(e.target.value)}>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            Rig
            <select
              required
              value={form.rigId}
              onChange={(e) => setForm({ ...form, rigId: e.target.value })}
            >
              {clientRigs.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="form-row">
          <label className="field">
            PO Number
            <input
              value={form.poNumber}
              onChange={(e) => setForm({ ...form, poNumber: e.target.value })}
            />
          </label>
          <label className="field">
            Assign Inspector
            <select
              value={form.inspectorId}
              onChange={(e) => setForm({ ...form, inspectorId: e.target.value })}
            >
              {inspectors.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="check">
          <input
            type="checkbox"
            checked={form.clientCanAccessOngoing}
            onChange={(e) => setForm({ ...form, clientCanAccessOngoing: e.target.checked })}
          />
          Client can access reports while it&apos;s ongoing
        </label>

        <div className="actions">
          <button className="btn" type="submit">
            Save & Assign Inspector
          </button>
        </div>
      </form>
    </div>
  )
}
