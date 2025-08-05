const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI;

mongoose.connect(MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true })
    .then(() => console.log('MongoDB connected'))
    .catch(err => console.log(err));

const entrySchema = new mongoose.Schema({
    date: { type: String, required: true },
    content: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
});

const Entry = mongoose.model('Entry', entrySchema);

// API Endpoints
app.post('/api/entries', async (req, res) => {
    const { date, content } = req.body;
    const newEntry = new Entry({ date, content });
    try {
        const savedEntry = await newEntry.save();
        res.status(201).json(savedEntry);
    } catch (err) {
        res.status(500).json({ message: 'Error creating entry', error: err });
    }
});

app.get('/api/entries/:date', async (req, res) => {
    try {
        const entries = await Entry.find({ date: req.params.date });
        res.json(entries);
    } catch (err) {
        res.status(500).json({ message: 'Error fetching entries', error: err });
    }
});

app.put('/api/entries/:id', async (req, res) => {
    const { content } = req.body;
    try {
        const updatedEntry = await Entry.findByIdAndUpdate(req.params.id, { content }, { new: true });
        res.json(updatedEntry);
    } catch (err) {
        res.status(500).json({ message: 'Error updating entry', error: err });
    }
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));