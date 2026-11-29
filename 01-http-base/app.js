const express = require('express');

const app = express();

app.use(express.json());

function requireJson(req, res, next) {
  if (!req.is('application/json')) {
    return res.status(415).type('application/json').json({
      error: 'Content-Type debe ser application/json.',
    });
  }

  return next();
}

let nextId = 3;
const notes = [
  { id: '1', title: 'Aprender métodos HTTP', content: 'Entender qué representa cada método.' },
  { id: '2', title: 'Diseñar una matriz', content: 'Definir rutas, status y formatos antes de codear.' },
];

function isValidId(id) {
  return /^\d+$/.test(id);
}

app.get('/notes', (req, res) => {
  res.status(200).type('application/json').json(notes);
});

app.post('/notes', requireJson, (req, res) => {
  const title = req.body?.title;

  if (typeof title !== 'string' || title.trim() === '') {
    return res.status(400).type('application/json').json({
      error: 'El campo title es obligatorio y debe ser texto.',
    });
  }

  const note = {
    id: String(nextId++),
    title: title.trim(),
    content: typeof req.body.content === 'string' ? req.body.content : '',
  };

  notes.push(note);

  return res.status(201).location(`/notes/${note.id}`).type('application/json').json(note);
});

app.get('/notes/:id', (req, res) => {
  const { id } = req.params;

  if (!isValidId(id)) {
    return res.status(400).type('application/json').json({ error: 'El ID debe contener solo números.' });
  }

  const note = notes.find((item) => item.id === id);

  if (!note) {
    return res.status(404).type('application/json').json({ error: 'Nota no encontrada.' });
  }

  return res.status(200).type('application/json').json(note);
});

app.patch('/notes/:id', requireJson, (req, res) => {
  const { id } = req.params;

  if (!isValidId(id)) {
    return res.status(400).type('application/json').json({ error: 'El ID debe contener solo números.' });
  }

  const note = notes.find((item) => item.id === id);

  if (!note) {
    return res.status(404).type('application/json').json({ error: 'Nota no encontrada.' });
  }

  if (Object.keys(req.body || {}).length === 0) {
    return res.status(400).type('application/json').json({ error: 'El body no puede estar vacío.' });
  }

  if (req.body.title !== undefined && (typeof req.body.title !== 'string' || req.body.title.trim() === '')) {
    return res.status(400).type('application/json').json({ error: 'title debe ser texto no vacío.' });
  }

  if (req.body.content !== undefined && typeof req.body.content !== 'string') {
    return res.status(400).type('application/json').json({ error: 'content debe ser texto.' });
  }

  if (req.body.title !== undefined) note.title = req.body.title.trim();
  if (req.body.content !== undefined) note.content = req.body.content;

  return res.status(200).type('application/json').json(note);
});

app.delete('/notes/:id', (req, res) => {
  const { id } = req.params;

  if (!isValidId(id)) {
    return res.status(400).type('application/json').json({ error: 'El ID debe contener solo números.' });
  }

  const noteIndex = notes.findIndex((item) => item.id === id);

  if (noteIndex === -1) {
    return res.status(404).type('application/json').json({ error: 'Nota no encontrada.' });
  }

  notes.splice(noteIndex, 1);

  return res.status(204).end();
});

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).type('application/json').json({ error: 'JSON malformado.' });
  }

  return next(err);
});

module.exports = app;
