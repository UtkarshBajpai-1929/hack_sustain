export function nearestGpsReading(readings, timestamp = Date.now()) {
  if (!readings?.length) return null;
  return readings.reduce((best, item) => Math.abs(item.timestamp - timestamp) < Math.abs(best.timestamp - timestamp) ? item : best);
}

export function formatCoordinates(lat, lng) {
  if (lat == null || lng == null) return 'Waiting for GPS';
  return `${Number(lat).toFixed(5)}, ${Number(lng).toFixed(5)}`;
}
