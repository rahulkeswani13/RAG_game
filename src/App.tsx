import { lazy, Suspense, type ReactNode } from 'react'
import { Navigate, Route, Routes, useParams, useSearchParams } from 'react-router-dom'
import { AppShell } from './components/AppShell'
import { ErrorBoundary } from './components/ErrorBoundary'
import { FeatureRoute } from './components/FeatureRoute'
import { isOn, type FeatureFlag } from './config/features'
import Map from './screens/Map'
import NodeDetail from './screens/NodeDetail'
import LearnRunner from './screens/LearnRunner'
import Glossary from './screens/Glossary'
import ReviewRunner from './screens/ReviewRunner'
import IncidentSim from './screens/IncidentSim'

const BossFight = lazy(() => import('./screens/BossFight'))
const BossRubric = lazy(() => import('./screens/BossRubric'))
const Profile = lazy(() => import('./screens/Profile'))
const MedalCabinet = lazy(() => import('./screens/MedalCabinet'))
const Locker = lazy(() => import('./screens/Locker'))
const WeeklyGauntlet = lazy(() => import('./screens/WeeklyGauntlet'))
const MockInterview = lazy(() => import('./screens/MockInterview'))
const Spellbook = lazy(() => import('./screens/Spellbook'))
const SpellbookPeek = lazy(() =>
  import('./design/widgets/SpellbookPeek').then((mod) => ({ default: mod.SpellbookPeek })),
)
const XFeedCaseStudy = lazy(() => import('./screens/XFeedCaseStudy'))

function RouteFallback() {
  return <p className="px-4 py-10 font-code text-xs text-mid">Loading</p>
}

function RedirectLearnToPlay() {
  const { worldId, depth } = useParams()
  return <Navigate to={`/world/${worldId}/play/${depth}`} replace />
}

function PlayRoute() {
  const { worldId, depth } = useParams()
  return <LearnRunner key={`${worldId}-${depth}`} />
}

function ReviewRoute() {
  const [params] = useSearchParams()
  return <ReviewRunner key={params.get('save') === '1' ? 'save' : 'due'} />
}

function InterviewRoute() {
  const [params] = useSearchParams()
  return <MockInterview key={params.get('mode') ?? 'choose'} />
}

function Hidden({ flag, children }: { flag: FeatureFlag; children: ReactNode }) {
  return (
    <FeatureRoute flag={flag}>
      <Suspense fallback={<RouteFallback />}>{children}</Suspense>
    </FeatureRoute>
  )
}

export default function App() {
  return (
    <div className="min-h-dvh bg-base font-ui text-hi">
      <ErrorBoundary>
        <AppShell>
          <Routes>
            <Route path="/" element={<Map />} />
            <Route path="/world/:worldId" element={<NodeDetail />} />
            <Route path="/world/:worldId/play/:depth" element={<PlayRoute />} />
            <Route path="/world/:worldId/learn/:depth" element={<RedirectLearnToPlay />} />
            <Route path="/world/:worldId/boss" element={<Hidden flag="boss"><BossRoute /></Hidden>} />
            <Route path="/world/:worldId/rubric" element={<Hidden flag="boss"><BossRubric /></Hidden>} />
            <Route path="/profile" element={<Hidden flag="profile"><Profile /></Hidden>} />
            <Route path="/medals" element={<Hidden flag="medals"><MedalCabinet /></Hidden>} />
            <Route path="/locker" element={<Hidden flag="locker"><Locker /></Hidden>} />
            <Route path="/glossary" element={<Glossary />} />
            <Route path="/case-study/x-feed" element={<Hidden flag="xCaseStudy"><XFeedCaseStudy /></Hidden>} />
            <Route path="/review" element={<ReviewRoute />} />
            <Route path="/weekly" element={<Hidden flag="weekly"><WeeklyGauntlet /></Hidden>} />
            <Route path="/interview" element={<Hidden flag="interview"><InterviewRoute /></Hidden>} />
            <Route path="/incident" element={<IncidentSim />} />
            <Route path="/incident/:incidentId" element={<IncidentSim />} />
            <Route path="/spellbook" element={<Hidden flag="spellbook"><Spellbook /></Hidden>} />
          </Routes>
          {isOn('spellbook') ? (
            <Suspense fallback={null}>
              <SpellbookPeek />
            </Suspense>
          ) : null}
        </AppShell>
      </ErrorBoundary>
    </div>
  )
}

function BossRoute() {
  const { worldId } = useParams()
  return <BossFight key={worldId} />
}
