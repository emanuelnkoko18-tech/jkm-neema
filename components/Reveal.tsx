'use client';

import {
  type CSSProperties,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from 'react';

type RevealDirection =
  | 'up'
  | 'down'
  | 'left'
  | 'right'
  | 'fade'
  | 'zoom';

interface RevealProps {
  children: ReactNode;
  className?: string;
  direction?: RevealDirection;
  delay?: number;
  duration?: number;
  once?: boolean;
  amount?: number;
}

export default function Reveal({
  children,
  className = '',
  direction = 'up',
  delay = 0,
  duration = 700,
  once = true,
  amount = 0.15,
}: RevealProps) {
  const elementRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const element = elementRef.current;

    if (!element) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);

          if (once) {
            observer.unobserve(element);
          }
        } else if (!once) {
          setIsVisible(false);
        }
      },
      {
        threshold: amount,
        rootMargin: '0px 0px -40px 0px',
      },
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [amount, once]);

  const hiddenTransform: Record<RevealDirection, string> = {
    up: 'translate3d(0, 36px, 0)',
    down: 'translate3d(0, -36px, 0)',
    left: 'translate3d(36px, 0, 0)',
    right: 'translate3d(-36px, 0, 0)',
    fade: 'translate3d(0, 0, 0)',
    zoom: 'scale(0.96)',
  };

  const style: CSSProperties = {
    opacity: isVisible ? 1 : 0,
    transform: isVisible
      ? 'translate3d(0, 0, 0) scale(1)'
      : hiddenTransform[direction],
    transitionProperty: 'opacity, transform',
    transitionDuration: `${duration}ms`,
    transitionDelay: `${delay}ms`,
    transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
    willChange: 'opacity, transform',
  };

  return (
    <div
      ref={elementRef}
      className={`motion-reveal ${className}`}
      style={style}
    >
      {children}
    </div>
  );
}