export async function extractJpegFrame(video, { width = 1280, height = 720, quality = 0.82 } = {}) {
  if (!video || video.readyState < 2 || !video.videoWidth) return null;
  const scale = Math.min(1, width / video.videoWidth, height / video.videoHeight);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(video.videoWidth * scale);
  canvas.height = Math.round(video.videoHeight * scale);
  const context = canvas.getContext('2d', { alpha: false });
  context.drawImage(video, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', quality));
  return blob ? { blob, width: canvas.width, height: canvas.height, capturedAt: Date.now() } : null;
}
