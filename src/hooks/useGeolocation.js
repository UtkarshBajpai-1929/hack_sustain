import { useEffect, useState } from 'react';

export function useGeolocation(enabled) {
  const [reading, setReading] = useState(null);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  useEffect(() => {
    if (!enabled) { setStatus('idle'); return; }
    if (!navigator.geolocation) { setStatus('error'); setError('Geolocation is not supported by this browser.'); return; }
    setStatus('requesting'); setError('');
    const id = navigator.geolocation.watchPosition(
      pos => { setReading({ latitude: pos.coords.latitude, longitude: pos.coords.longitude, accuracy: pos.coords.accuracy, timestamp: pos.timestamp }); setStatus('connected'); },
      err => { setStatus('error'); setError(err.code === 1 ? 'Location permission denied.' : err.code === 2 ? 'GPS position unavailable.' : 'GPS request timed out.'); },
      { enableHighAccuracy: true, maximumAge: 1500, timeout: 12000 },
    );
    return () => navigator.geolocation.clearWatch(id);
  }, [enabled]);
  return { reading, status, error };
}
