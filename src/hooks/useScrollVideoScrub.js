import { useCallback, useEffect, useRef, useState } from 'react';

const DESKTOP_VIDEO = '/assets/videos/ghats-aerial-journey-720.mp4';
const MOBILE_VIDEO = '/assets/videos/ghats-aerial-journey-360.mp4';

function getPreferredVideoSrc() {
  if (typeof window === 'undefined') return DESKTOP_VIDEO;
  const saveData = Boolean(navigator.connection && navigator.connection.saveData);
  const isSmallViewport = window.innerWidth < 768;
  return saveData || isSmallViewport ? MOBILE_VIDEO : DESKTOP_VIDEO;
}

function clamp01(val) {
  return Math.min(1, Math.max(0, val));
}

function bandOpacity(p, inStart, inEnd, outStart, outEnd) {
  if (p <= inStart || p >= outEnd) return 0;
  if (p < inEnd) return clamp01((p - inStart) / (inEnd - inStart));
  if (p > outStart) return clamp01(1 - (p - outStart) / (outEnd - outStart));
  return 1;
}

/**
 * Scroll-driven HTML5 video scrubbing hook.
 * Updates CSS custom properties directly on `stageRef` inside requestAnimationFrame
 * so scrolling causes zero per-frame React re-renders.
 */
export function useScrollVideoScrub() {
  const containerRef = useRef(null);
  const stageRef = useRef(null);
  const videoRef = useRef(null);

  const [videoSrc, setVideoSrc] = useState(getPreferredVideoSrc);
  const [hasVideoError, setHasVideoError] = useState(false);
  const [activeChapter, setActiveChapter] = useState(0);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  const targetProgressRef = useRef(0);
  const smoothedProgressRef = useRef(0);
  const durationRef = useRef(0);
  const rafIdRef = useRef(null);
  const isSeekingRef = useRef(false);
  const lastChapterRef = useRef(0);

  // Sync prefers-reduced-motion changes
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setPrefersReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Update responsive video source on resize (desktop <-> mobile)
  useEffect(() => {
    const handleResizeSource = () => {
      const next = getPreferredVideoSrc();
      setVideoSrc((prev) => (prev === next ? prev : next));
    };
    window.addEventListener('resize', handleResizeSource, { passive: true });
    return () => window.removeEventListener('resize', handleResizeSource);
  }, []);

  const computeScrollProgress = useCallback(() => {
    const el = containerRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    const scrollable = Math.max(1, rect.height - window.innerHeight);
    return clamp01(-rect.top / scrollable);
  }, []);

  const applyStageStyles = useCallback((p) => {
    const stage = stageRef.current;
    if (!stage) return;

    // Scene 1 (0.00 -> 0.36): Headline + tagline + CTAs exit smoothly upward
    const s1Exit = clamp01((p - 0.12) / 0.24);
    const s1Opacity = 1 - s1Exit;
    const s1Y = -s1Exit * 44;
    const s1TagY = -s1Exit * 62;

    // Scroll indicator fades out immediately on scroll
    const cueOpacity = clamp01(1 - p / 0.09);

    // Scene 2 (0.32 -> 0.74): Camera pull-back narrative
    const s2Opacity = bandOpacity(p, 0.32, 0.43, 0.65, 0.75);
    const s2Y = (1 - clamp01((p - 0.32) / 0.12)) * 28 - clamp01((p - 0.65) / 0.1) * 24;

    // Stage 3 (0.72 -> 1.00): Keep cinematic road visible, deepen purple scrim subtly, reveal HeroTripPanel
    const bookingOpacity = clamp01((p - 0.72) / 0.14);
    const bookingY = (1 - clamp01((p - 0.72) / 0.16)) * 32;
    const stage3Scrim = clamp01((p - 0.7) / 0.2);

    stage.style.setProperty('--s1-opacity', s1Opacity.toFixed(4));
    stage.style.setProperty('--s1-y', `${s1Y.toFixed(2)}px`);
    stage.style.setProperty('--s1-tag-y', `${s1TagY.toFixed(2)}px`);
    stage.style.setProperty('--s1-pe', s1Opacity > 0.2 ? 'auto' : 'none');
    stage.style.setProperty('--cue-opacity', cueOpacity.toFixed(4));
    stage.style.setProperty('--s2-opacity', s2Opacity.toFixed(4));
    stage.style.setProperty('--s2-y', `${s2Y.toFixed(2)}px`);
    stage.style.setProperty('--booking-opacity', bookingOpacity.toFixed(4));
    stage.style.setProperty('--booking-y', `${bookingY.toFixed(2)}px`);
    stage.style.setProperty('--booking-pe', bookingOpacity > 0.2 ? 'auto' : 'none');
    stage.style.setProperty('--stage3-scrim', (stage3Scrim * 0.45).toFixed(4));

    const chapter = p < 0.34 ? 0 : p < 0.73 ? 1 : 2;
    if (chapter !== lastChapterRef.current) {
      lastChapterRef.current = chapter;
      setActiveChapter(chapter);
    }
  }, []);

  const syncVideoTime = useCallback((normalizedProgress) => {
    const video = videoRef.current;
    const duration = durationRef.current;
    if (!video || !duration || !Number.isFinite(duration) || duration <= 0) return;
    if (isSeekingRef.current || video.seeking) return;

    const maxSafeTime = Math.max(0, duration - 0.05);
    const targetTime = Math.min(maxSafeTime, Math.max(0, normalizedProgress * maxSafeTime));

    if (Math.abs(targetTime - video.currentTime) > 0.033) {
      isSeekingRef.current = true;
      video.currentTime = targetTime;
    }
  }, []);

  // Main scroll + RAF interpolation loop (zero per-frame React state updates)
  useEffect(() => {
    if (prefersReducedMotion) return undefined;

    let active = true;

    const tick = () => {
      if (!active) return;

      const target = targetProgressRef.current;
      const current = smoothedProgressRef.current;
      const diff = target - current;

      if (Math.abs(diff) > 0.0008) {
        const next = current + diff * 0.16;
        smoothedProgressRef.current = next;
        applyStageStyles(next);
        syncVideoTime(next);
        rafIdRef.current = window.requestAnimationFrame(tick);
      } else {
        if (current !== target) {
          smoothedProgressRef.current = target;
          applyStageStyles(target);
          syncVideoTime(target);
        }
        rafIdRef.current = null;
      }
    };

    const scheduleTick = () => {
      targetProgressRef.current = computeScrollProgress();
      if (!rafIdRef.current) {
        rafIdRef.current = window.requestAnimationFrame(tick);
      }
    };

    rafIdRef.current = window.requestAnimationFrame(() => {
      rafIdRef.current = null;
      const initial = computeScrollProgress();
      targetProgressRef.current = initial;
      smoothedProgressRef.current = initial;
      applyStageStyles(initial);
      syncVideoTime(initial);
    });

    window.addEventListener('scroll', scheduleTick, { passive: true });
    window.addEventListener('resize', scheduleTick, { passive: true });

    return () => {
      active = false;
      window.removeEventListener('scroll', scheduleTick);
      window.removeEventListener('resize', scheduleTick);
      if (rafIdRef.current) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, [applyStageStyles, computeScrollProgress, prefersReducedMotion, syncVideoTime]);

  // Video lifecycle listeners: loadedmetadata, seeking, seeked
  useEffect(() => {
    const video = videoRef.current;
    if (!video || prefersReducedMotion) return undefined;

    const onLoadedMetadata = () => {
      durationRef.current = video.duration || 0;
      video.pause();
      syncVideoTime(smoothedProgressRef.current);
    };

    const onSeeking = () => {
      isSeekingRef.current = true;
    };

    const onSeeked = () => {
      isSeekingRef.current = false;
      const duration = durationRef.current;
      if (duration > 0) {
        const maxSafeTime = Math.max(0, duration - 0.05);
        const desiredTime = smoothedProgressRef.current * maxSafeTime;
        if (Math.abs(desiredTime - video.currentTime) > 0.045) {
          syncVideoTime(smoothedProgressRef.current);
        }
      }
    };

    video.addEventListener('loadedmetadata', onLoadedMetadata);
    video.addEventListener('seeking', onSeeking);
    video.addEventListener('seeked', onSeeked);

    if (video.readyState >= 1) {
      onLoadedMetadata();
    }

    return () => {
      video.removeEventListener('loadedmetadata', onLoadedMetadata);
      video.removeEventListener('seeking', onSeeking);
      video.removeEventListener('seeked', onSeeked);
      isSeekingRef.current = false;
    };
  }, [prefersReducedMotion, syncVideoTime, videoSrc]);

  const handleVideoError = useCallback(() => {
    setHasVideoError(true);
  }, []);

  return {
    containerRef,
    stageRef,
    videoRef,
    videoSrc,
    hasVideoError,
    activeChapter,
    prefersReducedMotion,
    handleVideoError,
  };
}
