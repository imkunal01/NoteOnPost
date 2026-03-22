const {
  createNote,
  getNotesByUser,
  updateNoteById,
  deleteNoteById,
} = require("../models/noteModel");

async function createNoteHandler(req, res) {
  try {
    const { title, content = "" } = req.body;
    const userId = req.user.userId;

    if (!title || !title.trim()) {
      return res.status(400).json({ ok: false, message: "Title is required" });
    }

    const note = await createNote(userId, title.trim(), content);
    return res.status(201).json({ ok: true, note });
  } catch (error) {
    return res.status(500).json({ ok: false, message: "Server error", error: error.message });
  }
}

async function listNotesHandler(req, res) {
  try {
    const userId = req.user.userId;
    const { q } = req.query;

    const notes = await getNotesByUser(userId, q);
    return res.status(200).json({ ok: true, count: notes.length, notes });
  } catch (error) {
    return res.status(500).json({ ok: false, message: "Server error", error: error.message });
  }
}

async function updateNoteHandler(req, res) {
  try {
    const { id } = req.params;
    const userId = req.user.userId;
    const { title, content = "" } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ ok: false, message: "Title is required" });
    }

    const updated = await updateNoteById(id, userId, title.trim(), content);

    if (!updated) {
      return res.status(404).json({ ok: false, message: "Note not found" });
    }

    return res.status(200).json({ ok: true, note: updated });
  } catch (error) {
    return res.status(500).json({ ok: false, message: "Server error", error: error.message });
  }
}

async function deleteNoteHandler(req, res) {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const deleted = await deleteNoteById(id, userId);

    if (!deleted) {
      return res.status(404).json({ ok: false, message: "Note not found" });
    }

    return res.status(200).json({ ok: true, message: "Note deleted successfully" });
  } catch (error) {
    return res.status(500).json({ ok: false, message: "Server error", error: error.message });
  }
}

module.exports = {
  createNoteHandler,
  listNotesHandler,
  updateNoteHandler,
  deleteNoteHandler,
};