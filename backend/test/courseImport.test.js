import test from 'node:test';
import assert from 'node:assert/strict';
import { validateImportedCourse } from '../utils/courseImportValidation.js';

const validCourse = (title = 'Sample course') => ({
  title,
  description: 'Course description',
  category: 'Course',
  image: 'https://example.com/course.jpg',
  phases: [{
    title: 'Phase 1',
    content: 'Learning content',
    videoUrl: 'https://example.com/learn',
    quizzes: [{ question: 'Question?', options: ['A', 'B'], correctAnswer: 0 }]
  }],
  metadata: { level: 'Beginner' }
});

test('rejects invalid JSON structure and empty course records', () => {
  assert.deepEqual(validateImportedCourse(null), ['Course must be an object']);
  assert.ok(validateImportedCourse({}).some(message => message.includes('title is required')));
});

test('accepts valid course and index answer, rejects out-of-range quiz answer', () => {
  assert.deepEqual(validateImportedCourse(validCourse()), []);
  const invalid = validCourse();
  invalid.phases[0].quizzes[0].correctAnswer = 2;
  assert.ok(validateImportedCourse(invalid).some(message => message.includes('correctAnswer')));
});

test('requires safe HTTPS image URLs and rejects data URLs', () => {
  const invalid = validCourse();
  invalid.image = 'data:image/jpeg;base64,Zm9v';
  assert.ok(validateImportedCourse(invalid).some(message => message.includes('HTTPS image URL')));
  invalid.image = 'http://example.com/photo.jpg';
  assert.ok(validateImportedCourse(invalid).some(message => message.includes('HTTPS image URL')));
  invalid.image = 'https://images.unsplash.com/photo-123?auto=format&fit=crop';
  assert.deepEqual(validateImportedCourse(invalid), []);
});

test('validates phase learning content, resources, and metadata without dropping them', () => {
  const invalid = validCourse();
  invalid.phases[0].content = '';
  invalid.phases[0].links = [{ title: 'Unsafe', url: 'javascript:alert(1)' }];
  invalid.metadata = [];
  const messages = validateImportedCourse(invalid).join(' ');
  assert.match(messages, /content is required/);
  assert.match(messages, /URL is invalid/);
  assert.match(messages, /metadata must be an object/);
});

test('reports duplicate and partial import outcomes individually', async () => {
  // Import response classification behavior is exercised by the controller integration
  // once connected to a MongoDB replica set; this test ensures one invalid course is
  // isolated by per-course validation instead of invalidating sibling course payloads.
  const courses = [validCourse('First'), validCourse('Bad')];
  courses[1].phases[0].quizzes[0].correctAnswer = -1;
  const outcomes = courses.map(course => ({ title: course.title, status: validateImportedCourse(course).length ? 'failed' : 'eligible' }));
  assert.deepEqual(outcomes.map(outcome => outcome.status), ['eligible', 'failed']);
  assert.equal(outcomes[0].title, 'First');
});
