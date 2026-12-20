export function getYouTubeId(url = '') {
  if (!url || typeof url !== 'string') return '';
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  return match ? match[1] : '';
}

export function getYouTubeEmbedUrl(url = '') {
  const id = getYouTubeId(url);
  return id ? `https://www.youtube.com/embed/${id}?rel=0` : url;
}

export function getYouTubePosterUrl(url = '') {
  const id = getYouTubeId(url);
  return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : '';
}

export function getCoursePoster(path) {
  if (!path) return '';
  const firstVideo = path.phases?.[0]?.links?.[0]?.url || path.phases?.[0]?.videoUrl;
  return getYouTubePosterUrl(firstVideo) || path.image || '';
}
