const path = require('node:path');
const { randomUUID } = require('node:crypto');
const bcrypt = require('bcryptjs');
const express = require('express');
const jwt = require('jsonwebtoken');

const app = express();
const port = process.env.PORT || 3000;
const jwtSecret = process.env.JWT_SECRET || 'development-only-change-me';
const users = [];
const notes = [];

if (!process.env.JWT_SECRET) {
  console.warn('JWT_SECRET is not set. Using a development-only signing key.');
}

app.use(express.json({ limit: '20kb' }));
app.use(express.static(path.join(__dirname, 'frontend')));

function createToken(user) {
  return jwt.sign({ username: user.username }, jwtSecret, {
    subject: user.id,
    expiresIn: '1h',
    algorithm: 'HS256',
  });
}

function requireSignIn(req, res, next) {
  const authorization = req.get('Authorization') || '';
  const [scheme, token] = authorization.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Please sign in to continue.' });
  }

  try {
    req.user = jwt.verify(token, jwtSecret, { algorithms: ['HS256'] });
    return next();
  } catch {
    return res.status(401).json({ message: 'Your session has expired. Please sign in again.' });
  }
}

app.post('/signup', async (req, res) => {
  const username = typeof req.body?.username === 'string'
    ? req.body.username.trim().toLowerCase()
    : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (username.length < 3 || username.length > 32) {
    return res.status(400).json({ message: 'Choose a username between 3 and 32 characters.' });
  }

  if (password.length < 8 || password.length > 72) {
    return res.status(400).json({ message: 'Use a password between 8 and 72 characters.' });
  }

  if (users.some((user) => user.username === username)) {
    return res.status(409).json({ message: 'That username is already taken.' });
  }

  const user = {
    id: randomUUID(),
    username,
    passwordHash: await bcrypt.hash(password, 10),
  };
  users.push(user);

  return res.status(201).json({
    token: createToken(user),
    username: user.username,
  });
});

app.post('/login', async (req, res) => {
  const username = typeof req.body?.username === 'string'
    ? req.body.username.trim().toLowerCase()
    : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const user = users.find((item) => item.username === username);

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ message: 'Username or password is incorrect.' });
  }

  return res.json({
    token: createToken(user),
    username: user.username,
  });
});

app.get('/notes', requireSignIn, (req, res) => {
  const userNotes = notes
    .filter((note) => note.userId === req.user.sub)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return res.json(userNotes);
});

app.post('/notes', requireSignIn, (req, res) => {
  const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
  const content = typeof req.body?.content === 'string' ? req.body.content.trim() : '';

  if (!content || content.length > 5000 || title.length > 100) {
    return res.status(400).json({ message: 'Add note text (up to 5,000 characters).' });
  }

  const note = {
    id: randomUUID(),
    userId: req.user.sub,
    title: title || 'Untitled note',
    content,
    createdAt: new Date().toISOString(),
  };
  notes.push(note);

  return res.status(201).json(note);
});

app.delete('/notes/:id', requireSignIn, (req, res) => {
  const noteIndex = notes.findIndex(
    (note) => note.id === req.params.id && note.userId === req.user.sub,
  );

  if (noteIndex === -1) {
    return res.status(404).json({ message: 'Note not found.' });
  }

  notes.splice(noteIndex, 1);
  return res.status(204).end();
});

app.listen(port, () => {
  console.log(`Notes app is running at http://localhost:${port}`);
});
