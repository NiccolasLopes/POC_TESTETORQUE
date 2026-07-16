import { useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useStore } from '../data/store'
import type { DropsFields, LgiFields, LsaFields, WcFields } from '../types'

const defaultLsaResults = [
  { code: 'KL1', description: 'Certificados de homologação', result: 'OK' as const },
  { code: 'KL2', description: 'Registro de manutenção', result: 'OK' as const },
  { code: 'KLBO1', description: 'Placa de identificação', result: 'OK' as const },
  { code: 'KLBO2', description: 'Estrutura externa', result: 'OK' as const },
  { code: 'KLBO6', description: 'Condições do casco', result: 'OK' as const },
]

export function InspectorItemForm() {
  const { jobId, itemId } = useParams()
  const navigate = useNavigate()
  const { user, jobs, items, addItem, updateItem, submitItem } = useStore()
  const job = jobs.find((j) => j.id === jobId)
  const existing = items.find((i) => i.id === itemId)

  const [title, setTitle] = useState(existing?.title ?? '')
  const [drops, setDrops] = useState<DropsFields>(
    existing?.drops ?? {
      itemType: '',
      refNumber: '',
      zone: '',
      location: '',
      subLocation: '',
      primaryRetention: '',
      secondaryRetention: '',
      safetySecurity: '',
      height: '',
      weight: '',
      drawingRef: '',
      comment: '',
      ropeAccessRequired: false,
      escapeRoute: false,
    },
  )
  const [lgi, setLgi] = useState<LgiFields>(
    existing?.lgi ?? {
      inspectionKind: 'Visual',
      itemType: '',
      description: '',
      serialNumber: '',
      manufacturer: '',
      standard: '',
      location: '',
      swl: '',
      unit: 't',
      nextExam: '12 Months',
      nextExamDate: '',
      result: 'Accepted',
    },
  )
  const [lsa, setLsa] = useState<LsaFields>(
    existing?.lsa ?? {
      equipment: 'Lifeboat / Baleeira',
      checklistName: 'IT LSA 09 001_form02',
      inspectionPeriod: 'Anual',
      overall: 'Pendente',
      results: defaultLsaResults,
    },
  )
  const [wc, setWc] = useState<WcFields>(
    existing?.wc ?? {
      equipment: 'Guindaste / Crane',
      manufacturer: '',
      model: '',
      serialNumber: '',
      workLoad: '',
      testLoad: '',
      referenceNorm: 'PETROBRAS N-381',
      result: 'Aprovado',
      observations: '',
    },
  )

  const type = job?.type
  const canEdit = !existing || existing.status === 'draft' || existing.status === 'rejected'

  const computedTitle = useMemo(() => {
    if (title.trim()) return title
    if (type === 'DROPS') return drops.itemType || 'Item DROPS'
    if (type === 'LGI') return lgi.itemType ? `${lgi.itemType} — ${lgi.serialNumber}` : 'Item LGI'
    if (type === 'LSA') return `${lsa.equipment} · ${lsa.inspectionPeriod}`
    if (type === 'W&C') return `${wc.equipment} · ${wc.model || wc.serialNumber || 'teste de carga'}`
    return 'Item'
  }, [title, type, drops, lgi, lsa, wc])

  if (!job || !user) {
    return (
      <div className="page">
        <div className="card empty">Job não encontrado.</div>
      </div>
    )
  }

  function persist(andSubmit: boolean) {
    const payload = {
      jobId: job!.id,
      title: computedTitle,
      inspectorId: user!.id,
      drops: type === 'DROPS' ? drops : undefined,
      lgi: type === 'LGI' ? lgi : undefined,
      lsa: type === 'LSA' ? lsa : undefined,
      wc: type === 'W&C' ? wc : undefined,
    }

    if (existing) {
      updateItem(existing.id, payload)
      if (andSubmit) submitItem(existing.id)
      navigate(`/inspector/jobs/${job!.id}`)
      return
    }

    const created = addItem({ ...payload, status: 'draft' })
    if (andSubmit) submitItem(created.id)
    navigate(`/inspector/jobs/${job!.id}`)
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!canEdit) return
    persist(false)
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>{existing ? 'Editar item' : 'Novo item'} · {job.type}</h1>
          <p className="mono">{job.number} — {job.description}</p>
        </div>
        <Link className="btn secondary" to={`/inspector/jobs/${job.id}`}>
          Voltar
        </Link>
      </div>

      <form className="card form" onSubmit={onSubmit}>
        <label className="field">
          Título do item
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={computedTitle}
            disabled={!canEdit}
          />
        </label>

        {type === 'DROPS' && (
          <>
            <div className="form-row">
              <label className="field">
                Item Type
                <input
                  required
                  disabled={!canEdit}
                  value={drops.itemType}
                  onChange={(e) => setDrops({ ...drops, itemType: e.target.value })}
                />
              </label>
              <label className="field">
                Ref # / Item #
                <input
                  disabled={!canEdit}
                  value={drops.refNumber}
                  onChange={(e) => setDrops({ ...drops, refNumber: e.target.value })}
                />
              </label>
            </div>
            <div className="form-row">
              <label className="field">
                Zone/Section
                <input
                  disabled={!canEdit}
                  value={drops.zone}
                  onChange={(e) => setDrops({ ...drops, zone: e.target.value })}
                />
              </label>
              <label className="field">
                Location/Area
                <input
                  disabled={!canEdit}
                  value={drops.location}
                  onChange={(e) => setDrops({ ...drops, location: e.target.value })}
                />
              </label>
            </div>
            <div className="form-row">
              <label className="field">
                Primary Retention
                <input
                  disabled={!canEdit}
                  value={drops.primaryRetention}
                  onChange={(e) => setDrops({ ...drops, primaryRetention: e.target.value })}
                />
              </label>
              <label className="field">
                Secondary
                <input
                  disabled={!canEdit}
                  value={drops.secondaryRetention}
                  onChange={(e) => setDrops({ ...drops, secondaryRetention: e.target.value })}
                />
              </label>
            </div>
            <div className="form-row">
              <label className="field">
                Safety Security
                <input
                  disabled={!canEdit}
                  value={drops.safetySecurity}
                  onChange={(e) => setDrops({ ...drops, safetySecurity: e.target.value })}
                />
              </label>
              <label className="field">
                Drawing Ref #
                <input
                  disabled={!canEdit}
                  value={drops.drawingRef}
                  onChange={(e) => setDrops({ ...drops, drawingRef: e.target.value })}
                />
              </label>
            </div>
            <div className="form-row">
              <label className="field">
                Height
                <input
                  disabled={!canEdit}
                  value={drops.height}
                  onChange={(e) => setDrops({ ...drops, height: e.target.value })}
                />
              </label>
              <label className="field">
                Weight
                <input
                  disabled={!canEdit}
                  value={drops.weight}
                  onChange={(e) => setDrops({ ...drops, weight: e.target.value })}
                />
              </label>
            </div>
            <div className="form-row">
              <label className="check">
                <input
                  type="checkbox"
                  disabled={!canEdit}
                  checked={drops.ropeAccessRequired}
                  onChange={(e) => setDrops({ ...drops, ropeAccessRequired: e.target.checked })}
                />
                Rope Access Required
              </label>
              <label className="check">
                <input
                  type="checkbox"
                  disabled={!canEdit}
                  checked={drops.escapeRoute}
                  onChange={(e) => setDrops({ ...drops, escapeRoute: e.target.checked })}
                />
                Escape Route
              </label>
            </div>
          </>
        )}

        {type === 'LGI' && (
          <>
            <label className="field">
              Inspection Type
              <select
                disabled={!canEdit}
                value={lgi.inspectionKind}
                onChange={(e) =>
                  setLgi({
                    ...lgi,
                    inspectionKind: e.target.value as LgiFields['inspectionKind'],
                  })
                }
              >
                <option>Visual</option>
                <option>Test</option>
                <option>Load Test</option>
                <option>Not Found</option>
              </select>
            </label>
            <div className="form-row">
              <label className="field">
                Item Type *
                <input
                  required
                  disabled={!canEdit}
                  value={lgi.itemType}
                  onChange={(e) => setLgi({ ...lgi, itemType: e.target.value })}
                />
              </label>
              <label className="field">
                Serial Number *
                <input
                  required
                  disabled={!canEdit}
                  value={lgi.serialNumber}
                  onChange={(e) => setLgi({ ...lgi, serialNumber: e.target.value })}
                />
              </label>
            </div>
            <label className="field">
              Description *
              <input
                required
                disabled={!canEdit}
                value={lgi.description}
                onChange={(e) => setLgi({ ...lgi, description: e.target.value })}
              />
            </label>
            <div className="form-row">
              <label className="field">
                Manufacturer *
                <input
                  disabled={!canEdit}
                  value={lgi.manufacturer}
                  onChange={(e) => setLgi({ ...lgi, manufacturer: e.target.value })}
                />
              </label>
              <label className="field">
                Standard *
                <input
                  disabled={!canEdit}
                  value={lgi.standard}
                  onChange={(e) => setLgi({ ...lgi, standard: e.target.value })}
                />
              </label>
            </div>
            <div className="form-row">
              <label className="field">
                Safe Working Load
                <input
                  disabled={!canEdit}
                  value={lgi.swl}
                  onChange={(e) => setLgi({ ...lgi, swl: e.target.value })}
                />
              </label>
              <label className="field">
                Unit
                <select
                  disabled={!canEdit}
                  value={lgi.unit}
                  onChange={(e) => setLgi({ ...lgi, unit: e.target.value })}
                >
                  <option value="t">t</option>
                  <option value="kg">kg</option>
                </select>
              </label>
            </div>
            <div className="form-row">
              <label className="field">
                Next Exam
                <select
                  disabled={!canEdit}
                  value={lgi.nextExam}
                  onChange={(e) => setLgi({ ...lgi, nextExam: e.target.value })}
                >
                  <option>6 Months</option>
                  <option>12 Months</option>
                </select>
              </label>
              <label className="field">
                Next Exam Date
                <input
                  type="date"
                  disabled={!canEdit}
                  value={lgi.nextExamDate}
                  onChange={(e) => setLgi({ ...lgi, nextExamDate: e.target.value })}
                />
              </label>
            </div>
          </>
        )}

        {type === 'LSA' && (
          <>
            <div className="form-row">
              <label className="field">
                Equipamento
                <input
                  disabled={!canEdit}
                  value={lsa.equipment}
                  onChange={(e) => setLsa({ ...lsa, equipment: e.target.value })}
                />
              </label>
              <label className="field">
                Período
                <select
                  disabled={!canEdit}
                  value={lsa.inspectionPeriod}
                  onChange={(e) =>
                    setLsa({
                      ...lsa,
                      inspectionPeriod: e.target.value as LsaFields['inspectionPeriod'],
                    })
                  }
                >
                  <option>Anual</option>
                  <option>Quinquenal</option>
                </select>
              </label>
            </div>
            <div className="checklist">
              {lsa.results.map((row, idx) => (
                <div key={row.code} className="checklist-row">
                  <strong className="mono">{row.code}</strong>
                  <span>{row.description}</span>
                  <div className="pill-group">
                    {(['OK', 'N.OK', 'N/A'] as const).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        disabled={!canEdit}
                        className={
                          row.result === opt
                            ? opt === 'OK'
                              ? 'active-ok'
                              : opt === 'N.OK'
                                ? 'active-nok'
                                : 'active-na'
                            : ''
                        }
                        onClick={() => {
                          const results = [...lsa.results]
                          results[idx] = { ...row, result: opt }
                          setLsa({ ...lsa, results })
                        }}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {type === 'W&C' && (
          <>
            <div className="form-row">
              <label className="field">
                Equipment
                <input
                  disabled={!canEdit}
                  value={wc.equipment}
                  onChange={(e) => setWc({ ...wc, equipment: e.target.value })}
                />
              </label>
              <label className="field">
                Manufacturer
                <input
                  disabled={!canEdit}
                  value={wc.manufacturer}
                  onChange={(e) => setWc({ ...wc, manufacturer: e.target.value })}
                />
              </label>
            </div>
            <div className="form-row">
              <label className="field">
                Model
                <input
                  disabled={!canEdit}
                  value={wc.model}
                  onChange={(e) => setWc({ ...wc, model: e.target.value })}
                />
              </label>
              <label className="field">
                Serial Number
                <input
                  disabled={!canEdit}
                  value={wc.serialNumber}
                  onChange={(e) => setWc({ ...wc, serialNumber: e.target.value })}
                />
              </label>
            </div>
            <div className="form-row">
              <label className="field">
                Work Load
                <input
                  disabled={!canEdit}
                  value={wc.workLoad}
                  onChange={(e) => setWc({ ...wc, workLoad: e.target.value })}
                />
              </label>
              <label className="field">
                Load Test
                <input
                  disabled={!canEdit}
                  value={wc.testLoad}
                  onChange={(e) => setWc({ ...wc, testLoad: e.target.value })}
                />
              </label>
            </div>
            <div className="form-row">
              <label className="field">
                Reference Norm
                <input
                  disabled={!canEdit}
                  value={wc.referenceNorm}
                  onChange={(e) => setWc({ ...wc, referenceNorm: e.target.value })}
                />
              </label>
              <label className="field">
                Result
                <select
                  disabled={!canEdit}
                  value={wc.result}
                  onChange={(e) =>
                    setWc({ ...wc, result: e.target.value as WcFields['result'] })
                  }
                >
                  <option>Aprovado</option>
                  <option>Reprovado</option>
                </select>
              </label>
            </div>
            <label className="field">
              Observações
              <textarea
                disabled={!canEdit}
                value={wc.observations}
                onChange={(e) => setWc({ ...wc, observations: e.target.value })}
              />
            </label>
          </>
        )}

        {canEdit && (
          <div className="actions">
            <button className="btn secondary" type="submit">
              Salvar rascunho
            </button>
            <button className="btn" type="button" onClick={() => persist(true)}>
              Salvar e enviar para Qualidade
            </button>
          </div>
        )}
      </form>
    </div>
  )
}
