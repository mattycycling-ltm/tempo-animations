import './App.css';
import { useState } from 'react';
import { Navbar, type PageView } from './components/Navbar';
import { Footer } from './components/Footer';

// Views
import { HomeView } from './views/HomeView';
import { LearnView } from './views/LearnView';
import { WorkoutsView } from './views/WorkoutsView';
import { WorkoutDetailView } from './views/WorkoutDetailView';
import { FollowAlongView } from './views/FollowAlongView';
import { WorkoutCompletionView } from './views/WorkoutCompletionView';
import { ExpertsView } from './views/ExpertsView';
import { PlaygroundView } from './views/PlaygroundView';
import { MyBeatSpeedView } from './views/MyBeatSpeedView';
import { ProgramDetailView } from './views/ProgramDetailView';
import { LegalView, type LegalSection } from './views/LegalView';

import type { WorkoutType } from './types';

function App() {
  const [currentPage, setCurrentPage] = useState<PageView>(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const pageParam = urlParams.get('page') as PageView | null;
    const workoutParam = urlParams.get('workout');
    if (pageParam) return pageParam;
    if (workoutParam) return 'follow-along';
    return 'home';
  });

  const [params, setParams] = useState<Record<string, string>>(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const workoutParam = urlParams.get('workout');
    const bpmParam = urlParams.get('bpm');
    const workoutIdParam = urlParams.get('workoutId') || urlParams.get('id');
    const paramObj: Record<string, string> = {};
    if (workoutParam) paramObj.workout = workoutParam;
    if (bpmParam) paramObj.bpm = bpmParam;
    if (workoutIdParam) paramObj.id = workoutIdParam;
    const sectionParam = urlParams.get('section');
    if (sectionParam) paramObj.section = sectionParam;
    return paramObj;
  });

  const handleNavigate = (page: PageView, newParams: Record<string, string> = {}) => {
    setCurrentPage(page);
    setParams(newParams);

    // Sync browser URL cleanly without page reload
    const searchParams = new URLSearchParams();
    searchParams.set('page', page);
    Object.entries(newParams).forEach(([k, v]) => searchParams.set(k, v));
    window.history.pushState({}, '', `${window.location.pathname}?${searchParams.toString()}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderCurrentView = () => {
    switch (currentPage) {
      case 'learn':
        return <LearnView onNavigate={handleNavigate} />;
      case 'workouts':
        return <WorkoutsView onNavigate={handleNavigate} />;
      case 'workout-detail':
        return <WorkoutDetailView workoutId={params.id || 'beginner-full-body'} onNavigate={handleNavigate} />;
      case 'program-detail':
        return <ProgramDetailView programId={params.id || 'prog-pushup'} onNavigate={handleNavigate} />;
      case 'follow-along':
        return (
          <FollowAlongView
            workoutTypeParam={(params.workout as WorkoutType) || 'pushups'}
            bpmParam={params.bpm ? Number(params.bpm) : 80}
            workoutIdParam={params.id || params.workoutId}
            onNavigate={handleNavigate}
          />
        );
      case 'completion':
        return (
          <WorkoutCompletionView
            workoutTitle={params.workoutTitle}
            duration={params.duration}
            exercisesCount={params.exercisesCount}
            bpm={params.bpm}
            onNavigate={handleNavigate}
          />
        );
      case 'experts':
        return <ExpertsView onNavigate={handleNavigate} />;
      case 'playground':
        return <PlaygroundView onNavigate={handleNavigate} />;
      case 'legal':
        return <LegalView section={params.section as LegalSection | undefined} onNavigate={handleNavigate} />;
      case 'mybeatspeed':
        return <MyBeatSpeedView onNavigate={handleNavigate} />;
      case 'home':
      default:
        return <HomeView onNavigate={handleNavigate} />;
    }
  };

  const isFollowAlong = currentPage === 'follow-along';

  return (
    <div className="app-root">
      {!isFollowAlong && <Navbar currentPage={currentPage} onNavigate={handleNavigate} />}
      <main className="main-content-container">{renderCurrentView()}</main>
      {!isFollowAlong && <Footer onNavigate={handleNavigate} />}
    </div>
  );
}

export default App;
