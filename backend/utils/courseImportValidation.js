export const validateImportedCourse = (course) => {
  const errors = [];
  const requiredText = (value) => typeof value === 'string' && value.trim().length > 0;
  if (!course || typeof course !== 'object' || Array.isArray(course)) return ['Course must be an object'];
  if (!requiredText(course.title)) errors.push('title is required');
  if (!requiredText(course.description)) errors.push('description is required');
  if (!requiredText(course.category)) errors.push('category is required');
  if (typeof course.image !== 'string' || course.image.length > 2048) errors.push('image must be a URL string');
  else {
    try {
      const imageUrl = new URL(course.image);
      const knownImageHost = imageUrl.hostname === 'images.unsplash.com';
      const hasImageExtension = /\.(png|jpe?g|webp|gif|avif)(?:$|[?#])/i.test(imageUrl.pathname + imageUrl.search);
      if (imageUrl.protocol !== 'https:' || !(knownImageHost || hasImageExtension)) errors.push('image must be an HTTPS image URL from a supported image host or have an image file extension');
    } catch { errors.push('image must be a valid HTTPS image URL'); }
  }
  if (!Array.isArray(course.phases) || !course.phases.length) errors.push('at least one phase is required');
  else course.phases.forEach((phase, phaseIndex) => {
    const prefix = `phase ${phaseIndex + 1}`;
    if (!phase || typeof phase !== 'object' || Array.isArray(phase)) { errors.push(`${prefix} must be an object`); return; }
    if (!requiredText(phase.title)) errors.push(`${prefix}: title is required`);
    if (!requiredText(phase.content)) errors.push(`${prefix}: content is required`);
    if (phase.description !== undefined && typeof phase.description !== 'string') errors.push(`${prefix}: description must be text`);
    if (phase.videoUrl !== undefined && phase.videoUrl !== '') {
      try { if (!['https:', 'http:'].includes(new URL(phase.videoUrl).protocol)) throw new Error(); }
      catch { errors.push(`${prefix}: videoUrl must be a valid HTTP(S) URL`); }
    }
    for (const field of ['files', 'links']) {
      if (phase[field] !== undefined && !Array.isArray(phase[field])) errors.push(`${prefix}: ${field} must be an array`);
      else (phase[field] || []).forEach((resource, resourceIndex) => {
        if (!resource || !requiredText(resource.title) || !requiredText(resource.url)) errors.push(`${prefix}: ${field}[${resourceIndex + 1}] requires title and URL`);
        else { try { if (!['https:', 'http:'].includes(new URL(resource.url).protocol)) throw new Error(); } catch { errors.push(`${prefix}: ${field}[${resourceIndex + 1}] URL is invalid`); } }
      });
    }
    if (!Array.isArray(phase.quizzes) || !phase.quizzes.length) errors.push(`${prefix}: at least one quiz question is required`);
    else phase.quizzes.forEach((quiz, quizIndex) => {
      const qp = `${prefix}, question ${quizIndex + 1}`;
      if (!quiz || typeof quiz !== 'object' || !requiredText(quiz.question)) { errors.push(`${qp}: question text is required`); return; }
      if (!Array.isArray(quiz.options) || quiz.options.length < 2 || quiz.options.some(option => !requiredText(option))) errors.push(`${qp}: at least two non-empty options are required`);
      if (!Array.isArray(quiz.options)) return;
      const answer = quiz.correctAnswer;
      const validIndex = Number.isInteger(answer) && answer >= 0 && answer < quiz.options.length;
      const validText = typeof answer === 'string' && quiz.options.includes(answer);
      if (!validIndex && !validText) errors.push(`${qp}: correctAnswer must identify one of its options`);
    });
  });
  if (course.metadata !== undefined && (!course.metadata || typeof course.metadata !== 'object' || Array.isArray(course.metadata))) errors.push('metadata must be an object');
  return errors;
};
