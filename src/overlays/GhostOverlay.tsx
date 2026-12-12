import React, { useEffect, useRef } from 'react';
import { GhostTransform, NormalizedLandmark, OverlayMode } from '../types';
import { KEY_JOINT_INDICES, SKELETON_CONNECTIONS } from '../pose/poseEngine';

interface GhostOverlayProps {
  referenceUrl: string;
  mode: OverlayMode;
  transform: GhostTransform;
  onChangeTransform: (updater: (prev: GhostTransform) => GhostTransform) => void;
  silhouetteUrl?: string | null;
  outlineUrl?: string | null;
  referenceLandmarks?: NormalizedLandmark[] | null;
  liveLandmarks?: NormalizedLandmark[] | null;
  showLiveSkeleton?: boolean;
  onTapFocus?: (clientX: number, clientY: number) => void;
}

interface PointerPos {
  x: number;
  y: number;
}

function buildTransformCss(t: {
  x: number;
  y: number;
  scale: number;
  rotation: number;
  flipX: boolean;
}): string {
  return `translate3d(${t.x}px, ${t.y}px, 0) scale(${t.scale}) rotate(${t.rotation}deg) scaleX(${t.flipX ? -1 : 1})`;
}

export const GhostOverlay: React.FC<GhostOverlayProps> = React.memo(
  ({
    referenceUrl,
    mode,
    transform,
    onChangeTransform,
    silhouetteUrl,
    outlineUrl,
    referenceLandmarks,
    liveLandmarks,
    showLiveSkeleton = false,
    onTapFocus,
  }) => {
    const layerRef = useRef<HTMLDivElement | null>(null);
    const pointersRef = useRef<Map<number, PointerPos>>(new Map());
    const liveTransformRef = useRef<GhostTransform>(transform);
    const pendingTransformRef = useRef<{
      x: number;
      y: number;
      scale: number;
      rotation: number;
    } | null>(null);
    const rafIdRef = useRef<number | null>(null);
    const isInteractingRef = useRef(false);

    const gestureStartRef = useRef<{
      distance: number;
      angle: number;
      scale: number;
      rotation: number;
      midX: number;
      midY: number;
      tx: number;
      ty: number;
      moved: boolean;
    } | null>(null);

    // Keep ref synced with external prop updates (buttons, reset, flip)
    useEffect(() => {
      liveTransformRef.current = transform;
      if (!isInteractingRef.current && layerRef.current) {
        layerRef.current.style.transform = buildTransformCss(transform);
      }
    }, [transform]);

    useEffect(() => {
      return () => {
        if (rafIdRef.current !== null) {
          window.cancelAnimationFrame(rafIdRef.current);
        }
      };
    }, []);

    const scheduleGpuTransform = (next: {
      x: number;
      y: number;
      scale: number;
      rotation: number;
    }) => {
      pendingTransformRef.current = next;
      if (rafIdRef.current !== null) return;
      rafIdRef.current = window.requestAnimationFrame(() => {
        rafIdRef.current = null;
        const p = pendingTransformRef.current;
        if (p && layerRef.current) {
          layerRef.current.style.transform = buildTransformCss({
            ...p,
            flipX: liveTransformRef.current.flipX,
          });
        }
      });
    };

    const commitPendingTransform = () => {
      const p = pendingTransformRef.current;
      if (!p) return;
      pendingTransformRef.current = null;
      onChangeTransform((prev) => ({
        ...prev,
        x: p.x,
        y: p.y,
        scale: p.scale,
        rotation: p.rotation,
      }));
    };

    const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

      const current = pendingTransformRef.current
        ? { ...liveTransformRef.current, ...pendingTransformRef.current }
        : liveTransformRef.current;

      const pts = Array.from(pointersRef.current.values());
      if (pts.length === 1) {
        isInteractingRef.current = true;
        gestureStartRef.current = {
          distance: 0,
          angle: 0,
          scale: current.scale,
          rotation: current.rotation,
          midX: pts[0].x,
          midY: pts[0].y,
          tx: current.x,
          ty: current.y,
          moved: false,
        };
      } else if (pts.length === 2) {
        isInteractingRef.current = true;
        const dx = pts[1].x - pts[0].x;
        const dy = pts[1].y - pts[0].y;
        gestureStartRef.current = {
          distance: Math.hypot(dx, dy) || 1,
          angle: (Math.atan2(dy, dx) * 180) / Math.PI,
          scale: current.scale,
          rotation: current.rotation,
          midX: (pts[0].x + pts[1].x) / 2,
          midY: (pts[0].y + pts[1].y) / 2,
          tx: current.x,
          ty: current.y,
          moved: true,
        };
      }
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      if (!pointersRef.current.has(e.pointerId)) return;
      pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (transform.locked || transform.hidden || !gestureStartRef.current) return;

      const pts = Array.from(pointersRef.current.values());
      const start = gestureStartRef.current;

      if (pts.length === 1) {
        const dx = pts[0].x - start.midX;
        const dy = pts[0].y - start.midY;
        if (Math.hypot(dx, dy) > 4) {
          start.moved = true;
        }
        scheduleGpuTransform({
          x: start.tx + dx,
          y: start.ty + dy,
          scale: start.scale,
          rotation: start.rotation,
        });
      } else if (pts.length >= 2) {
        const dx = pts[1].x - pts[0].x;
        const dy = pts[1].y - pts[0].y;
        const dist = Math.hypot(dx, dy) || 1;
        const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
        const midX = (pts[0].x + pts[1].x) / 2;
        const midY = (pts[0].y + pts[1].y) / 2;

        const nextScale = Math.max(0.35, Math.min(3.2, start.scale * (dist / start.distance)));
        const nextRot = start.rotation + (angle - start.angle);

        scheduleGpuTransform({
          scale: nextScale,
          rotation: nextRot,
          x: start.tx + (midX - start.midX),
          y: start.ty + (midY - start.midY),
        });
      }
    };

    const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
      const start = gestureStartRef.current;
      if (pointersRef.current.size === 1 && start && !start.moved && onTapFocus) {
        onTapFocus(e.clientX, e.clientY);
      }
      pointersRef.current.delete(e.pointerId);
      if (pointersRef.current.size === 0) {
        isInteractingRef.current = false;
        gestureStartRef.current = null;
        commitPendingTransform();
      }
    };

    const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
      if (transform.locked || transform.hidden) return;
      const delta = e.deltaY > 0 ? -0.06 : 0.06;
      onChangeTransform((prev) => ({
        ...prev,
        scale: Math.max(0.35, Math.min(3.2, prev.scale + delta)),
      }));
    };

    const opacityValue = transform.hidden ? 0 : transform.opacity / 100;

    const activeImageSrc =
      mode === 'silhouette' && silhouetteUrl
        ? silhouetteUrl
        : mode === 'outline' && outlineUrl
          ? outlineUrl
          : referenceUrl;

    const showImageLayer = mode !== 'skeleton';

    return (
      <div
        className="absolute inset-0 z-10 overflow-hidden touch-none select-none"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleWheel}
      >
        {/* GPU-Composited Transformed Reference Layer */}
        <div
          ref={layerRef}
          className="w-full h-full flex items-center justify-center pointer-events-none transition-opacity duration-150 will-change-transform"
          style={{
            opacity: opacityValue,
            transform: buildTransformCss(transform),
            transformOrigin: 'center center',
          }}
        >
          {showImageLayer && (
            <img
              src={activeImageSrc}
              alt="Pose reference guide"
              referrerPolicy="no-referrer"
              decoding="async"
              draggable={false}
              className={`max-w-full max-h-full w-full h-full object-contain ${
                mode === 'outline' ? 'drop-shadow-[0_0_2px_rgba(255,255,255,0.65)]' : ''
              }`}
            />
          )}

          {mode === 'skeleton' && referenceLandmarks && (
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="xMidYMid meet"
              className="w-full h-full"
            >
              {SKELETON_CONNECTIONS.map(([a, b]) => {
                const p1 = referenceLandmarks[a];
                const p2 = referenceLandmarks[b];
                if (!p1 || !p2 || (p1.visibility ?? 1) < 0.35 || (p2.visibility ?? 1) < 0.35) {
                  return null;
                }
                return (
                  <line
                    key={`${a}-${b}`}
                    x1={p1.x * 100}
                    y1={p1.y * 100}
                    x2={p2.x * 100}
                    y2={p2.y * 100}
                    stroke="#E1E3E7"
                    strokeWidth="0.65"
                    strokeLinecap="round"
                    strokeOpacity="0.92"
                  />
                );
              })}
              {KEY_JOINT_INDICES.map((idx) => {
                const pt = referenceLandmarks[idx];
                if (!pt || (pt.visibility ?? 1) < 0.35) return null;
                const isHead = idx === 0;
                return (
                  <g key={idx}>
                    <circle
                      cx={pt.x * 100}
                      cy={pt.y * 100}
                      r={isHead ? 2.4 : 1.15}
                      fill={isHead ? 'none' : '#FFFFFF'}
                      stroke="#FFFFFF"
                      strokeWidth={isHead ? '0.65' : '0.35'}
                    />
                  </g>
                );
              })}
            </svg>
          )}
        </div>

        {/* Optional faint live subject skeleton echo when Pose Assistant is active */}
        {showLiveSkeleton && liveLandmarks && (
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="xMidYMid slice"
            className="pointer-events-none absolute inset-0 w-full h-full opacity-55"
          >
            {SKELETON_CONNECTIONS.map(([a, b]) => {
              const p1 = liveLandmarks[a];
              const p2 = liveLandmarks[b];
              if (!p1 || !p2 || (p1.visibility ?? 1) < 0.45 || (p2.visibility ?? 1) < 0.45) {
                return null;
              }
              return (
                <line
                  key={`live-${a}-${b}`}
                  x1={p1.x * 100}
                  y1={p1.y * 100}
                  x2={p2.x * 100}
                  y2={p2.y * 100}
                  stroke="#C9CDD3"
                  strokeWidth="0.45"
                  strokeDasharray="1.2 1.2"
                />
              );
            })}
          </svg>
        )}
      </div>
    );
  }
);
