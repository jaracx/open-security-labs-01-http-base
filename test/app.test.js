const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const app = require('../app');

test('GET /notes devuelve 200 y JSON', async () => {
  const response = await request(app).get('/notes');

  assert.equal(response.status, 200);
  assert.match(response.headers['content-type'], /^application\/json/);
  assert.ok(Array.isArray(response.body));
});

test('POST /notes crea una nota y devuelve 201 con Location', async () => {
  const response = await request(app)
    .post('/notes')
    .send({ title: 'Nueva nota', content: 'Contenido de prueba' });

  assert.equal(response.status, 201);
  assert.equal(response.headers.location, `/notes/${response.body.id}`);
  assert.equal(response.body.title, 'Nueva nota');
});

test('POST /notes rechaza body inválido con 400', async () => {
  const response = await request(app).post('/notes').send({ content: 'Sin título' });

  assert.equal(response.status, 400);
  assert.match(response.headers['content-type'], /^application\/json/);
});

test('POST /notes rechaza texto plano con 415', async () => {
  const response = await request(app)
    .post('/notes')
    .set('Content-Type', 'text/plain')
    .send('nota sin JSON');

  assert.equal(response.status, 415);
});

test('GET /notes/:id devuelve 404 para una nota inexistente', async () => {
  const response = await request(app).get('/notes/999999');

  assert.equal(response.status, 404);
});

test('GET /notes/:id rechaza IDs inválidos con 400', async () => {
  const response = await request(app).get('/notes/abc');

  assert.equal(response.status, 400);
});

test('PATCH /notes/:id modifica parcialmente una nota', async () => {
  const response = await request(app)
    .patch('/notes/1')
    .send({ title: 'Título actualizado' });

  assert.equal(response.status, 200);
  assert.equal(response.body.title, 'Título actualizado');
});

test('PATCH /notes/:id rechaza un body vacío con 400', async () => {
  const response = await request(app).patch('/notes/1').send({});

  assert.equal(response.status, 400);
});

test('PATCH /notes/:id rechaza texto plano con 415', async () => {
  const response = await request(app)
    .patch('/notes/1')
    .set('Content-Type', 'text/plain')
    .send('texto');

  assert.equal(response.status, 415);
});

test('DELETE /notes/:id devuelve 204 sin body', async () => {
  const response = await request(app).delete('/notes/2');

  assert.equal(response.status, 204);
  assert.equal(response.text, '');
});

test('DELETE /notes/:id devuelve 404 si ya fue borrada', async () => {
  await request(app).delete('/notes/1');
  const response = await request(app).delete('/notes/1');

  assert.equal(response.status, 404);
});
