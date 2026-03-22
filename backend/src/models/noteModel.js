const { pool } = require("../config/database");

async function createNote(userId, title, content) {
  const result = await pool.query(
    `INSERT INTO notes (user_id, title, content)
     VALUES ($1, $2, $3)
     RETURNING id, user_id, title, content, created_at, updated_at`,
    [userId, title, content]
  );
  return result.rows[0];
}

async function getNotesByUser(userId, q) {
  if (q && q.trim()) {
    const search = `%${q.trim()}%`;
    const result = await pool.query(
      `SELECT id, user_id, title, content, created_at, updated_at
       FROM notes
       WHERE user_id = $1
         AND (title ILIKE $2 OR content ILIKE $2)
       ORDER BY created_at DESC`,
      [userId, search]
    );
    return result.rows;
  }

  const result = await pool.query(
    `SELECT id, user_id, title, content, created_at, updated_at
     FROM notes
     WHERE user_id = $1
     ORDER BY created_at DESC`,
    [userId]
  );
  return result.rows;
}

async function updateNoteById(noteId, userId, title, content) {
  const result = await pool.query(
    `UPDATE notes
     SET title = $1, content = $2, updated_at = NOW()
     WHERE id = $3 AND user_id = $4
     RETURNING id, user_id, title, content, created_at, updated_at`,
    [title, content, noteId, userId]
  );
  return result.rows[0] || null;
}

async function deleteNoteById(noteId, userId) {
  const result = await pool.query(
    `DELETE FROM notes
     WHERE id = $1 AND user_id = $2
     RETURNING id`,
    [noteId, userId]
  );
  return result.rows[0] || null;
}

module.exports = {
  createNote,
  getNotesByUser,
  updateNoteById,
  deleteNoteById,
};