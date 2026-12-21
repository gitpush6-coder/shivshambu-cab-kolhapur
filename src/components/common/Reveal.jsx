import { useReveal } from '../../hooks/useReveal';

export default function Reveal({ children, delay = 0, className = '' }) {
  const { ref, visible } = useReveal();

  return (
    <div
      ref={ref}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
      className={`reveal ${visible ? 'reveal-visible' : ''} ${className}`}
    >
      {children}
    </div>
  );
}
