import { Navigate, Route, Routes, useParams, useSearchParams } from 'react-router-dom'
import { AppShell } from './components/AppShell'
import { ErrorBoundary } from './components/ErrorBoundary'
import Map from './screens/Map'
import NodeDetail from './screens/NodeDetail'
import LearnRunner from './screens/LearnRunner'
import BossFight from './screens/BossFight'
import BossRubric from './screens/BossRubric'
import Profile from './screens/Profile'
import MedalCabinet from './screens/MedalCabinet'
import Locker from './screens/Locker'
import Glossary from './screens/Glossary'
import ReviewRunner from './screens/ReviewRunner'
import WeeklyGauntlet from './screens/WeeklyGauntlet'
import MockInterview from './screens/MockInterview'
import IncidentSim from './screens/IncidentSim'
import Spellbook from './screens/Spellbook'
import { SpellbookPeek } from './design/widgets/SpellbookPeek'

function RedirectLearnToPlay() {
  const { worldId, depth } = useParams()
  return <Navigate to={`/world/${worldId}/play/${depth}`} replace />
}

function PlayRoute() {
  const { worldId, depth } = useParams()
  return <LearnRunner key={`${worldId}-${depth}`} />
}

function BossRoute() {
  const { worldId } = useParams()
  return <BossFight key={worldId} />
}

function ReviewRoute() {
  const [params] = useSearchParams()
  return <ReviewRunner key={params.get('save') === '1' ? 'save' : 'due'} />
}

function InterviewRoute() {
  const [params] = useSearchParams()
  return <MockInterview key={params.get('mode') ?? 'choose'} />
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
            <Route path="/world/:worldId/boss" element={<BossRoute />} />
            <Route path="/world/:worldId/rubric" element={<BossRubric />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/medals" element={<MedalCabinet />} />
            <Route path="/locker" element={<Locker />} />
            <Route path="/glossary" element={<Glossary />} />
            <Route path="/review" element={<ReviewRoute />} />
            <Route path="/weekly" element={<WeeklyGauntlet />} />
            <Route path="/interview" element={<InterviewRoute />} />
            <Route path="/incident" element={<IncidentSim />} />
            <Route path="/incident/:incidentId" element={<IncidentSim />} />
            <Route path="/spellbook" element={<Spellbook />} />
          </Routes>
          <SpellbookPeek />
        </AppShell>
      </ErrorBoundary>
    </div>
  )
}
