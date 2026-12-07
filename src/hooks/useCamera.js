import { useCallback, useEffect, useRef, useState } from 'react';

export function useCamera() {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach(track => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setStatus('idle');
  }, []);
  const start = useCallback(async () => {
    setError('');
    if (!navigator.mediaDevices?.getUserMedia) { setStatus('error'); setError('Camera access requires HTTPS or localhost.'); return false; }
    setStatus('requesting');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
      streamRef.current = stream;
      if (videoRef.current) { videoRef.current.srcObject = stream; await videoRef.current.play(); }
      setStatus('connected'); return true;
    } catch (err) {
      setStatus('error');
      setError(err.name === 'NotAllowedError' ? 'Camera permission was denied. Allow camera access in browser settings.' : err.name === 'NotFoundError' ? 'No camera was found on this device.' : 'Unable to start the camera. Check browser permissions and try again.');
      return false;
    }
  }, []);
  useEffect(() => () => streamRef.current?.getTracks().forEach(track => track.stop()), []);
  return { videoRef, status, error, start, stop };
}
