export type Role = 'analyst' | 'inspector' | 'quality' | 'client'

export type InspectionType = 'DROPS' | 'LSA' | 'W&C' | 'LGI'

export type JobStage =
  | 'job_created'
  | 'in_inspection'
  | 'quality_review'
  | 'completed'

export type ItemStatus = 'draft' | 'submitted' | 'approved' | 'rejected'

export type User = {
  id: string
  name: string
  role: Role
  clientId?: string
}

export type Client = {
  id: string
  name: string
}

export type Rig = {
  id: string
  name: string
  clientId: string
}

export type Job = {
  id: string
  number: string
  description: string
  type: InspectionType
  clientId: string
  rigId: string
  poNumber?: string
  inspectionDate: string
  nextInspection: string
  stage: JobStage
  clientCanAccessOngoing: boolean
  inspectorIds: string[]
  createdAt: string
}

export type DropsFields = {
  itemType: string
  refNumber: string
  zone: string
  location: string
  subLocation: string
  primaryRetention: string
  secondaryRetention: string
  safetySecurity: string
  height?: string
  weight?: string
  drawingRef?: string
  comment?: string
  ropeAccessRequired: boolean
  escapeRoute: boolean
}

export type LgiFields = {
  inspectionKind: 'Visual' | 'Test' | 'Load Test' | 'Not Found'
  itemType: string
  description: string
  serialNumber: string
  manufacturer: string
  standard: string
  location: string
  swl: string
  unit: string
  nextExam: string
  nextExamDate: string
  result: string
}

export type LsaFields = {
  equipment: string
  checklistName: string
  inspectionPeriod: 'Anual' | 'Quinquenal'
  results: { code: string; description: string; result: 'OK' | 'N.OK' | 'N/A' }[]
  overall: 'Aprovado' | 'Reprovado' | 'Pendente'
}

export type WcFields = {
  equipment: string
  manufacturer: string
  model: string
  serialNumber: string
  workLoad: string
  testLoad: string
  referenceNorm: string
  result: 'Aprovado' | 'Reprovado'
  observations?: string
}

export type InspectionItem = {
  id: string
  jobId: string
  status: ItemStatus
  title: string
  inspectorId: string
  qualityComment?: string
  reviewedBy?: string
  reviewedAt?: string
  submittedAt?: string
  drops?: DropsFields
  lgi?: LgiFields
  lsa?: LsaFields
  wc?: WcFields
}
