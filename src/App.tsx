import { useState } from 'react';
import { Header } from './components/layout/Header';
import { MobileActionBar } from './components/layout/MobileActionBar';
import { MotionStage } from './lib/motion/MotionStage';
import { useActiveSection } from './lib/navigation/useActiveSection';
import { Hero } from './sections/Hero';
import { EventStrip } from './sections/EventStrip';
import { History } from './sections/History';
import { Memorial } from './sections/Memorial';
import { Programme } from './sections/Programme';
import { Participation, type ParticipationMode } from './sections/Participation';
import { Venue } from './sections/Venue';
import { Footer } from './sections/Footer';

export default function App() {
  const activeSection = useActiveSection();
  const [participationMode, setParticipationMode] =
    useState<ParticipationMode>('attendance');

  return (
    <MotionStage>
      <Header activeSection={activeSection} />
      <main id="main-content" className="flex-1">
        <Hero />
        <EventStrip />
        <History />
        <Memorial />
        <Programme
          onSelectCompetitionMode={() => setParticipationMode('competition')}
        />
        <Participation
          mode={participationMode}
          onModeChange={setParticipationMode}
        />
        <Venue />
      </main>
      <Footer />
      <MobileActionBar activeSection={activeSection} />
    </MotionStage>
  );
}
