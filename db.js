const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/zooshop';
const USERS_FILE = path.join(__dirname, 'users.json');

const userSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);

async function connectDB() {
    await mongoose.connect(MONGODB_URI);
    console.log('Підключено до MongoDB:', MONGODB_URI);
}

async function migrateFromJsonIfEmpty() {
    const count = await User.countDocuments();
    if (count > 0 || !fs.existsSync(USERS_FILE)) {
        return;
    }

    try {
        const data = JSON.parse(fs.readFileSync(USERS_FILE, 'utf8'));
        if (!Array.isArray(data) || data.length === 0) {
            return;
        }

        await User.insertMany(
            data.map((user) => ({
                id: user.id || Date.now().toString(),
                name: user.name,
                email: user.email.toLowerCase().trim(),
                password: user.password,
                createdAt: user.createdAt ? new Date(user.createdAt) : new Date()
            })),
            { ordered: false }
        ).catch(() => {});

        console.log(`Імпортовано ${data.length} користувач(ів) з users.json у MongoDB`);
    } catch (error) {
        console.warn('Не вдалося імпортувати users.json:', error.message);
    }
}

function toPublicUser(user) {
    const doc = user.toObject ? user.toObject() : user;
    return {
        id: doc.id,
        name: doc.name,
        email: doc.email,
        createdAt: doc.createdAt instanceof Date ? doc.createdAt.toISOString() : doc.createdAt
    };
}

module.exports = { connectDB, migrateFromJsonIfEmpty, User, toPublicUser };
