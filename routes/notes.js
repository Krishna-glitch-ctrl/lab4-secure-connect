const express = require('express');
const Note = require('../models/Note');
const { verifyToken, authorizeRole } = require('../middleware/auth');
const appEvents = require('../events/appEvents');

const router = express.Router();


router.use(verifyToken);


router.get('/', async (req, res) => {
  try {
    const notes = await Note.find({ owner: req.user.id });
    res.status(200).json(notes);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching notes' });
  }
});


router.post('/', async (req, res) => {
  try {
    const { title, content } = req.body;
    if (!title || !content) {
      return res.status(400).json({ message: 'Title and content are required' });
    }

    const note = await Note.create({
      title,
      content,
      owner: req.user.id
    });

    appEvents.emit('noteCreated', note.title, req.user.id);

    res.status(201).json(note);
  } catch (err) {
    res.status(500).json({ message: 'Error creating note' });
  }
});


router.put('/:id', async (req, res) => {
  try {
    const note = await Note.findOneAndUpdate(
      { _id: req.params.id, owner: req.user.id },
      { title: req.body.title, content: req.body.content },
      { new: true }
    );

    if (!note) return res.status(404).json({ message: 'Note not found' });
    res.status(200).json(note);
  } catch (err) {
    res.status(500).json({ message: 'Error updating note' });
  }
});


router.delete('/:id', async (req, res) => {
  try {
    const note = await Note.findOneAndDelete({ _id: req.params.id, owner: req.user.id });
    if (!note) return res.status(404).json({ message: 'Note not found' });
    res.status(200).json({ message: 'Note deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting note' });
  }
});


router.get('/all', authorizeRole('admin'), async (req, res) => {
  const allNotes = await Note.find().populate('owner', 'username email');
  res.status(200).json(allNotes);
});

module.exports = router;