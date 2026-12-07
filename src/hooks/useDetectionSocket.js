import { useEffect } from 'react';
import { connectDetectionSocket } from '../services/socketService.js';
export function useDetectionSocket(onDetection, onStatus) {
  useEffect(() => connectDetectionSocket(onDetection, onStatus), [onDetection, onStatus]);
}
