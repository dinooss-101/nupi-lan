import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type RefAttributes,
  type RefObject,
} from 'react';
import {
  m,
  useInView,
  type HTMLMotionProps,
  type MotionProps,
} from 'motion/react';
import { useMotionStage } from '../../lib/motion/MotionStage';
import { cn } from '../../lib/utils';

const motionElements = {
  article: m.article,
  div: m.div,
  h1: m.h1,
  h2: m.h2,
  h3: m.h3,
  h4: m.h4,
  h5: m.h5,
  h6: m.h6,
  li: m.li,
  p: m.p,
  section: m.section,
  span: m.span,
} as const;

type MotionElementType = keyof typeof motionElements;

type TypingAnimationMotionComponent = ComponentType<
  Omit<HTMLMotionProps<'span'>, 'ref'> & RefAttributes<HTMLElement>
>;

export interface TypingAnimationProps extends Omit<MotionProps, 'children'> {
  children?: string;
  words?: string[];
  className?: string;
  duration?: number;
  typeSpeed?: number;
  deleteSpeed?: number;
  delay?: number;
  pauseDelay?: number;
  loop?: boolean;
  initialFull?: boolean;
  as?: MotionElementType;
  startOnView?: boolean;
  showCursor?: boolean;
  blinkCursor?: boolean;
  cursorStyle?: 'line' | 'block' | 'underscore';
}

function getCursorChar(cursorStyle: TypingAnimationProps['cursorStyle']): string {
  switch (cursorStyle) {
    case 'block':
      return '▌';
    case 'underscore':
      return '_';
    case 'line':
    default:
      return '|';
  }
}

export function TypingAnimation({
  children,
  words,
  className,
  duration = 100,
  typeSpeed,
  deleteSpeed,
  delay = 0,
  pauseDelay = 1000,
  loop = false,
  initialFull = false,
  as: Component = 'span',
  startOnView = true,
  showCursor = true,
  blinkCursor = true,
  cursorStyle = 'line',
  ...props
}: TypingAnimationProps) {
  const MotionComponent = motionElements[
    Component
  ] as TypingAnimationMotionComponent;

  const { reducedMotion } = useMotionStage();

  const wordsToAnimate = useMemo(
    () => words ?? (children ? [children] : []),
    [words, children],
  );
  const firstWord = wordsToAnimate[0] ?? '';
  const firstWordLength = Array.from(firstWord).length;
  const hasMultipleWords = wordsToAnimate.length > 1;
  const startWithFirstWord = initialFull && firstWordLength > 0;

  const [displayedText, setDisplayedText] = useState<string>(
    startWithFirstWord ? firstWord : '',
  );
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [currentCharIndex, setCurrentCharIndex] = useState(
    startWithFirstWord ? firstWordLength : 0,
  );
  const [phase, setPhase] = useState<'typing' | 'pause' | 'deleting'>(
    startWithFirstWord && (hasMultipleWords || loop) ? 'pause' : 'typing',
  );

  const elementRef = useRef<HTMLElement | null>(null);
  const isInView = useInView(elementRef as RefObject<Element>, {
    amount: 0.3,
    once: true,
  });

  const typingSpeed = typeSpeed ?? duration;
  const deletingSpeed = deleteSpeed ?? typingSpeed / 2;
  const shouldStart = !reducedMotion && (startOnView ? isInView : true);

  const animationSourceKey = useMemo(
    () => `${initialFull ? '1' : '0'}:${words ? words.join('\u0000') : (children ?? '')}`,
    [initialFull, words, children],
  );

  const [prevSourceKey, setPrevSourceKey] = useState(animationSourceKey);
  if (prevSourceKey !== animationSourceKey) {
    setPrevSourceKey(animationSourceKey);
    setDisplayedText(startWithFirstWord ? firstWord : '');
    setCurrentWordIndex(0);
    setCurrentCharIndex(startWithFirstWord ? firstWordLength : 0);
    setPhase(
      startWithFirstWord && (hasMultipleWords || loop) ? 'pause' : 'typing',
    );
  }

  useEffect(() => {
    if (!shouldStart || wordsToAnimate.length === 0) {
      return;
    }

    const timeoutDelay =
      delay > 0 && displayedText === ''
        ? delay
        : phase === 'typing'
          ? typingSpeed
          : phase === 'deleting'
            ? deletingSpeed
            : pauseDelay;

    const timeout = setTimeout(() => {
      const currentWord = wordsToAnimate[currentWordIndex] || '';
      const graphemes = Array.from(currentWord);

      switch (phase) {
        case 'typing':
          if (currentCharIndex < graphemes.length) {
            setDisplayedText(graphemes.slice(0, currentCharIndex + 1).join(''));
            setCurrentCharIndex(currentCharIndex + 1);
          } else if (hasMultipleWords || loop) {
            const isLastWord = currentWordIndex === wordsToAnimate.length - 1;
            if (!isLastWord || loop) {
              setPhase('pause');
            }
          }
          break;

        case 'pause':
          setPhase('deleting');
          break;

        case 'deleting':
          if (currentCharIndex > 0) {
            setDisplayedText(graphemes.slice(0, currentCharIndex - 1).join(''));
            setCurrentCharIndex(currentCharIndex - 1);
          } else {
            const nextIndex = (currentWordIndex + 1) % wordsToAnimate.length;
            setCurrentWordIndex(nextIndex);
            setPhase('typing');
          }
          break;
      }
    }, timeoutDelay);

    return () => clearTimeout(timeout);
  }, [
    shouldStart,
    phase,
    currentCharIndex,
    currentWordIndex,
    displayedText,
    wordsToAnimate,
    hasMultipleWords,
    loop,
    typingSpeed,
    deletingSpeed,
    pauseDelay,
    delay,
  ]);

  const currentWordGraphemes = Array.from(
    wordsToAnimate[currentWordIndex] || '',
  );
  const isComplete =
    !loop &&
    currentWordIndex === wordsToAnimate.length - 1 &&
    currentCharIndex >= currentWordGraphemes.length &&
    phase !== 'deleting';

  const visibleText = reducedMotion ? firstWord : displayedText;
  const shouldShowCursor =
    !reducedMotion &&
    showCursor &&
    !isComplete &&
    (hasMultipleWords || loop || currentCharIndex < currentWordGraphemes.length);

  return (
    <MotionComponent
      ref={elementRef}
      className={cn(
        Component === 'span' && 'inline-block',
        className,
      )}
      {...props}
    >
      {visibleText}
      {shouldShowCursor && (
        <span
          aria-hidden="true"
          className={cn(
            'inline-block font-normal not-italic ml-0.5 print:hidden',
            blinkCursor && 'animate-blink-cursor',
          )}
        >
          {getCursorChar(cursorStyle)}
        </span>
      )}
    </MotionComponent>
  );
}
