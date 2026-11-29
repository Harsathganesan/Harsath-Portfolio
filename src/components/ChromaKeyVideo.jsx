import React, { useEffect, useRef, useState } from 'react';
import { FilesetResolver, ImageSegmenter } from '@mediapipe/tasks-vision';

/**
 * ChromaKeyVideo
 * High-performance 60fps AI person extraction:
 * - Runs MediaPipe Selfie Segmentation on a lightweight mask canvas (max 384px wide)
 * - Uses GPU-accelerated canvas compositing (globalCompositeOperation = 'source-in')
 *   to draw the sharp video frame inside the feathered person mask (zero 1080p CPU loops!)
 * - Freezes cleanly on the final smiling frame (no loop).
 */
const ChromaKeyVideo = ({
  src = '/me-green.mp4',
  poster = '',
  similarity = 0.44,
  smoothness = 0.14,
  cropLeft = 0.14,
  cropRight = 0.18,
  className = '',
  style = {},
}) => {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!video || !canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = null;
    let isInView = true;
    let isTabVisible = !document.hidden;
    let hasDrawnFirstFrame = false;
    let isEnded = false;
    let cancelled = false;
    let segmenter = null;
    let segmenterReady = false;
    let maskInverted = null;
    let lastVideoTime = -1;

    // Lightweight offscreen canvases for fast mask generation
    const maskCanvas = document.createElement('canvas');
    const maskCtx = maskCanvas.getContext('2d', { willReadFrequently: true });
    let maskImageData = null;

    const initSegmenter = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks('/mediapipe/wasm');
        try {
          segmenter = await ImageSegmenter.createFromOptions(vision, {
            baseOptions: {
              modelAssetPath: '/mediapipe/selfie_segmenter.tflite',
              delegate: 'GPU',
            },
            runningMode: 'VIDEO',
            outputCategoryMask: false,
            outputConfidenceMasks: true,
          });
        } catch {
          segmenter = await ImageSegmenter.createFromOptions(vision, {
            baseOptions: {
              modelAssetPath: '/mediapipe/selfie_segmenter.tflite',
              delegate: 'CPU',
            },
            runningMode: 'VIDEO',
            outputCategoryMask: false,
            outputConfidenceMasks: true,
          });
        }
      } catch (err) {
        console.warn('MediaPipe ImageSegmenter unavailable:', err);
        segmenter = null;
      } finally {
        segmenterReady = true;
      }
    };

    const renderFrame = () => {
      const rawW = video.videoWidth;
      const rawH = video.videoHeight;
      if (!rawW || !rawH || !maskCtx) return;

      const clampedLeft = Math.max(0, Math.min(0.45, cropLeft));
      const clampedRight = Math.max(0, Math.min(0.85 - clampedLeft, cropRight));
      const sx = Math.round(rawW * clampedLeft);
      const sw = Math.max(1, Math.round(rawW * (1 - clampedLeft - clampedRight)));
      const sh = rawH;

      // Output canvas capped at 960px height for crisp display & smooth 60fps
      const outScale = sh > 960 ? 960 / sh : 1;
      const outW = Math.round(sw * outScale);
      const outH = Math.round(sh * outScale);

      if (canvas.width !== outW || canvas.height !== outH) {
        canvas.width = outW;
        canvas.height = outH;
      }

      if (segmenter) {
        let result = null;
        try {
          result = segmenter.segmentForVideo(video, performance.now());
          const confMask = result.confidenceMasks?.[0];
          const maskData = confMask ? confMask.getAsFloat32Array() : null;
          const mW = confMask ? confMask.width : rawW;
          const mH = confMask ? confMask.height : rawH;

          if (maskData && maskData.length === mW * mH) {
            if (maskInverted === null) {
              const c1 = maskData[2 * mW + 2];
              const c2 = maskData[2 * mW + (mW - 3)];
              const center = maskData[Math.floor(mH * 0.55) * mW + Math.floor(mW * 0.5)];
              maskInverted = (c1 + c2) * 0.5 > center;
            }

            if (maskCanvas.width !== mW || maskCanvas.height !== mH) {
              maskCanvas.width = mW;
              maskCanvas.height = mH;
              maskImageData = maskCtx.createImageData(mW, mH);
            }

            const lowConf = Math.max(0.15, Math.min(0.6, 0.52 - similarity * 0.4));
            const highConf = Math.min(0.95, lowConf + Math.max(0.14, smoothness * 2));
            const range = highConf - lowConf;
            const mPixels = maskImageData.data;
            const total = mW * mH;

            for (let p = 0; p < total; p++) {
              const rawVal = maskData[p];
              const conf = maskInverted ? 1 - rawVal : rawVal;
              let a = 255;
              if (conf <= lowConf) {
                a = 0;
              } else if (conf < highConf) {
                const t = (conf - lowConf) / range;
                a = Math.round(255 * (t * t * (3 - 2 * t)));
              }
              const idx = p * 4;
              mPixels[idx] = 255;
              mPixels[idx + 1] = 255;
              mPixels[idx + 2] = 255;
              mPixels[idx + 3] = a;
            }

            maskCtx.putImageData(maskImageData, 0, 0);

            // GPU-accelerated feathered mask + video compositing
            const mSx = Math.round(mW * clampedLeft);
            const mSw = Math.max(1, Math.round(mW * (1 - clampedLeft - clampedRight)));

            ctx.clearRect(0, 0, outW, outH);
            ctx.save();
            ctx.filter = 'blur(1.5px)';
            ctx.drawImage(maskCanvas, mSx, 0, mSw, mH, 0, 0, outW, outH);
            ctx.filter = 'none';
            ctx.globalCompositeOperation = 'source-in';
            ctx.drawImage(video, sx, 0, sw, sh, 0, 0, outW, outH);
            ctx.restore();
          }
        } catch {
          // Ignore transient frame errors
        } finally {
          if (result && typeof result.close === 'function') {
            result.close();
          }
        }
      } else {
        ctx.clearRect(0, 0, outW, outH);
        ctx.drawImage(video, sx, 0, sw, sh, 0, 0, outW, outH);
      }

      if (!hasDrawnFirstFrame) {
        hasDrawnFirstFrame = true;
        setIsReady(true);
      }
    };

    const processFrame = () => {
      if (cancelled) return;

      if (isEnded || video.ended) {
        if (video.readyState >= 2) {
          renderFrame();
        }
        isEnded = true;
        rafId = null;
        return;
      }

      if (!video.paused && video.readyState >= 2 && video.currentTime !== lastVideoTime) {
        lastVideoTime = video.currentTime;
        renderFrame();
      }

      rafId = requestAnimationFrame(processFrame);
    };

    const syncPlayback = () => {
      if (cancelled || isEnded || video.ended || !segmenterReady) return;

      if (isInView && isTabVisible) {
        video.play().catch(() => {});
        if (!rafId) {
          rafId = requestAnimationFrame(processFrame);
        }
      } else {
        video.pause();
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      }
    };

    const handleEnded = () => {
      isEnded = true;
      if (video.readyState >= 2) {
        renderFrame();
      }
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const handleVisibilityChange = () => {
      isTabVisible = !document.hidden;
      syncPlayback();
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isInView = entry.isIntersecting;
        syncPlayback();
      },
      { threshold: 0.05 }
    );

    observer.observe(container);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    video.addEventListener('ended', handleEnded);

    const handleLoadedData = () => {
      syncPlayback();
    };
    video.addEventListener('loadeddata', handleLoadedData);

    // Pause initially until segmenter is ready so video starts smoothly from frame 0
    video.pause();
    initSegmenter().then(() => {
      if (!cancelled) {
        try {
          video.currentTime = 0;
        } catch {}
        syncPlayback();
      }
    });

    return () => {
      cancelled = true;
      observer.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      video.removeEventListener('ended', handleEnded);
      video.removeEventListener('loadeddata', handleLoadedData);
      if (rafId) cancelAnimationFrame(rafId);
      video.pause();
      if (segmenter && typeof segmenter.close === 'function') {
        segmenter.close();
      }
    };
  }, [src, similarity, smoothness, cropLeft, cropRight]);

  return (
    <div
      ref={containerRef}
      className={`chroma-video-container ${className}`}
      style={{ pointerEvents: 'none', ...style }}
    >
      {/* Hidden source video element (plays once and freezes on final frame) */}
      <video
        ref={videoRef}
        src={src}
        muted
        playsInline
        preload="auto"
        crossOrigin="anonymous"
        style={{ display: 'none' }}
      />

      {!isReady && poster && (
        <img
          src={poster}
          alt="Developer preview"
          className="chroma-video-poster"
          style={{ pointerEvents: 'none' }}
        />
      )}

      <canvas
        ref={canvasRef}
        className="chroma-video-canvas"
        style={{
          pointerEvents: 'none',
          opacity: isReady ? 1 : 0,
        }}
      />
    </div>
  );
};

export default ChromaKeyVideo;
