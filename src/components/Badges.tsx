import type { ItemStatus, JobStage } from '../types'

const stageLabels: Record<JobStage, string> = {
  job_created: 'Job criado',
  in_inspection: 'Em inspeção',
  quality_review: 'Em qualidade',
  completed: 'Concluído',
}

const statusLabels: Record<ItemStatus, string> = {
  draft: 'Rascunho',
  submitted: 'Aguardando qualidade',
  approved: 'Aprovado',
  rejected: 'Reprovado',
}

export function StageBadge({ stage }: { stage: JobStage }) {
  return <span className={`badge stage-${stage}`}>{stageLabels[stage]}</span>
}

export function StatusBadge({ status }: { status: ItemStatus }) {
  return <span className={`badge status-${status}`}>{statusLabels[status]}</span>
}

export function TypeBadge({ type }: { type: string }) {
  return <span className="badge type">{type}</span>
}
