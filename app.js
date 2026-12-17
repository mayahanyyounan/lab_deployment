require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const MONGO_URI = process.env.MONGO_URI;

const databaseConnect = async () => {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('Database connected');
    } catch (error) {
        console.error('Database connection error:', error.message);
    }
};

const Book = mongoose.model('Book', new mongoose.Schema({
    title: String,
    author: String
}));

const app = express();
app.use(express.json());

app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
});

app.get('/books', async (req, res) => {
    try {
        res.json(await Book.find());
    } catch (error) {
        res.status(500).json({ message: 'Internal server error' });
    }
});

app.get('/books/:id', async (req, res) => {
    try {
        const book = await Book.findById(req.params.id);
        if (!book) return res.status(404).json({ message: 'Not found' });
        res.json(book);
    } catch (error) {
        res.status(400).json({ message: 'Invalid id' });
    }
});

app.post('/books', async (req, res) => {
    const data = req.body;
    const list = Array.isArray(data) ? data : [data];

    if (list.length === 0 || list.some(b => !b || !b.title || !b.author)) {
        return res.status(400).json({ message: 'every book needs a title and an author' });
    }

    try {
        const saved = await Book.insertMany(
            list.map(b => ({ title: b.title, author: b.author }))
        );
        res.status(201).json(Array.isArray(data) ? saved : saved[0]);
    } catch (error) {
        res.status(500).json({ message: 'Internal server error' });
    }
});

app.delete('/deleteOne/:title', async (req, res) => {
    try {
        const result = await Book.deleteOne({ title: req.params.title });
        if (result.deletedCount === 0) {
            return res.status(404).json({ message: 'Book not found' });
        }
        res.json({ message: 'Book deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Internal server error' });
    }
});
module.exports = app;

if (require.main === module) {
    databaseConnect();
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}