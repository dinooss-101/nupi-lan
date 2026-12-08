import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { LazyMotion, MotionConfig, domAnimation } from 'motion/react';
import {
  isReducedMotionPreferred,
  subscribeReducedMotion,
} from './preferences';
import type { GsapChronicleController } from './gsapChronicle';

interface MotionStageContextValue {
  reducedMotion: boolean;
  refreshScrollChoreography: () => void;
}

const MotionStageContext = createContext<MotionStageContextValue>({
  reducedMotion: false,
  refreshScrollChoreography: () => {},
});

export function useMotionStage(): MotionStageContextValue {
  return useContext(MotionStageContext);
}

export function MotionStage({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const gsapControllerRef = useRef<GsapChronicleController | null>(null);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);

  useEffect(() => {
    setReducedMotion(isReducedMotionPreferred());
    return subscribeReducedMotion(setReducedMotion);
  }, []);

  const refreshScrollChoreography = useCallback(() => {
    gsapControllerRef.current?.refresh();
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || reducedMotion) {
      gsapControllerRef.current?.cleanup();
      gsapControllerRef.current = null;
      return;
    }

    let disposed = false;

    void import('./gsapChronicle').then(async ({ mountGsapChronicle }) => {
      if (disposed || !rootRef.current) return;
      const controller = await mountGsapChronicle(rootRef.current);
      if (disposed) {
        controller.cleanup();
        return;
      }
      gsapControllerRef.current = controller;
    });

    return () => {
      disposed = true;
      gsapControllerRef.current?.cleanup();
      gsapControllerRef.current = null;
    };
  }, [reducedMotion]);

  const contextValue = useMemo(
    () => ({ reducedMotion, refreshScrollChoreography }),
    [reducedMotion, refreshScrollChoreography],
  );

  return (
    <LazyMotion features={domAnimation}>
      <MotionConfig reducedMotion="user">
        <MotionStageContext.Provider value={contextValue}>
          <div
            ref={rootRef}
            data-reduced-motion={reducedMotion ? 'true' : 'false'}
            className="min-h-screen bg-[var(--paper)] text-[var(--ink)] flex flex-col"
          >
            {children}
          </div>
        </MotionStageContext.Provider>
      </MotionConfig>
    </LazyMotion>
  );
}
