import { useEffect, useRef, useState } from 'react';
import { extractJpegFrame } from '../utils/frameUtils.js';
import { nearestGpsReading } from '../utils/gpsUtils.js';
import { submitFrame } from '../services/detectionService.js';

export function useFrameCapture({ active, videoRef, gpsReading, sessionId, fps = 2, onError, onDetection }) {
  const history = useRef([]);
  const [sent, setSent] = useState(0);
  useEffect(() => { if (gpsReading) { history.current = [...history.current, gpsReading].slice(-20); } }, [gpsReading]);
  useEffect(() => {
    if (!active) return;
    let busy = false;
    const timer = window.setInterval(async () => {
      if (busy) return;
      busy = true;
      try {
        const frame = await extractJpegFrame(videoRef.current);
        if (!frame) return;
        const gps = nearestGpsReading(history.current, frame.capturedAt);
        const result = await submitFrame({ ...frame, latitude: gps?.latitude, longitude: gps?.longitude, accuracy: gps?.accuracy, sessionId });
        if (!result?.skipped) {
          setSent(n => n + 1);
          const detection = result?.detection || result;
          if (detection?.id || detection?.detection_id) onDetection?.(detection);
        }
      } catch (err) { onError?.(err.message); }
      finally { busy = false; }
    }, Math.max(250, 1000 / Math.max(0.1, fps)));
    return () => window.clearInterval(timer);
  }, [active, videoRef, sessionId, fps, onError, onDetection]);
  return { sent };
}
