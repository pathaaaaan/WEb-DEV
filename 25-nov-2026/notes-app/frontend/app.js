const token = localStorage.getItem('notesToken');
const username = localStorage.getItem('notesUsername') || 'there';
const noteForm = document.querySelector('#note-form');
const notesList = document.querySelector('#notes-list');
const noteMessage = document.querySelector('#note-message');

if (!token) {
  window.location.replace('/signin.html');
} else {
  document.querySelector('#welcome-message').textContent = `Hi, ${username}`;
  loadNotes();
}

document.querySelector('#sign-out').addEventListener('click', () => {
  localStorage.removeItem('notesToken');
  localStorage.removeItem('notesUsername');
  window.location.assign('/signin.html');
});

noteForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  noteMessage.textContent = '';
  const formData = new FormData(noteForm);

  try {
    const response = await fetch('/notes', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        title: formData.get('title'),
        content: formData.get('content'),
      }),
    });
    const result = await response.json();

    if (response.status === 401) {
      signInAgain();
      return;
    }

    if (!response.ok) {
      noteMessage.textContent = result.message || 'Could not save your note.';
      return;
    }

    noteForm.reset();
    noteMessage.textContent = 'Note saved.';
    await loadNotes();
  } catch {
    noteMessage.textContent = 'Could not reach the server. Please try again.';
  }
});

async function loadNotes() {
  try {
    const response = await fetch('/notes', {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (response.status === 401) {
      signInAgain();
      return;
    }

    if (!response.ok) {
      throw new Error('Could not load notes.');
    }

    renderNotes(await response.json());
  } catch {
    notesList.textContent = 'Could not load your notes. Refresh the page to try again.';
  }
}

function renderNotes(notes) {
  notesList.replaceChildren();

  if (notes.length === 0) {
    const emptyMessage = document.createElement('p');
    emptyMessage.className = 'empty-message';
    emptyMessage.textContent = 'No notes yet. Save your first thought above.';
    notesList.append(emptyMessage);
    return;
  }

  for (const note of notes) {
    const article = document.createElement('article');
    article.className = 'note-card';

    const heading = document.createElement('h3');
    heading.textContent = note.title;
    const content = document.createElement('p');
    content.className = 'note-content';
    content.textContent = note.content;
    const footer = document.createElement('div');
    footer.className = 'note-card-footer';
    const date = document.createElement('time');
    date.dateTime = note.createdAt;
    date.textContent = new Date(note.createdAt).toLocaleDateString();
    const deleteButton = document.createElement('button');
    deleteButton.className = 'text-button delete-button';
    deleteButton.type = 'button';
    deleteButton.textContent = 'Delete';
    deleteButton.addEventListener('click', () => deleteNote(note.id));

    footer.append(date, deleteButton);
    article.append(heading, content, footer);
    notesList.append(article);
  }
}

async function deleteNote(id) {
  try {
    const response = await fetch(`/notes/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });

    if (response.status === 401) {
      signInAgain();
      return;
    }

    if (!response.ok) {
      throw new Error('Could not delete the note.');
    }

    await loadNotes();
  } catch {
    noteMessage.textContent = 'Could not delete the note. Please try again.';
  }
}

function signInAgain() {
  localStorage.removeItem('notesToken');
  localStorage.removeItem('notesUsername');
  window.location.replace('/signin.html');
}
