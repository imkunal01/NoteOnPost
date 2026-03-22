const express = require("express");
const authMiddleware = require("../middleware/auth");
const {
  createNoteHandler,
  listNotesHandler,
  updateNoteHandler,
  deleteNoteHandler,
} = require("../controllers/noteController");

const router = express.Router();

router.post("/", authMiddleware, createNoteHandler);
router.get("/", authMiddleware, listNotesHandler);
router.put("/:id", authMiddleware, updateNoteHandler);
router.delete("/:id", authMiddleware, deleteNoteHandler);

module.exports = router;

