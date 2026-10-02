import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { isOn, type FeatureFlag } from '../config/features'

export function FeatureRoute({ flag, children }: { flag: FeatureFlag; children: ReactNode }) {
  if (!isOn(flag)) return <Navigate to="/" replace />
  return children
}
