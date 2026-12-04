const http = require('http');
const url = require('url');
const { connectDB, migrateFromJsonIfEmpty, User, toPublicUser } = require('./db');

const PORT = 3000;

function setCORSHeaders(res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

function sendJSON(res, statusCode, data) {
    res.writeHead(statusCode, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(data));
}

function readBody(req) {
    return new Promise((resolve, reject) => {
        let body = '';
        req.on('data', (chunk) => {
            body += chunk.toString();
        });
        req.on('end', () => {
            try {
                resolve(body ? JSON.parse(body) : {});
            } catch (error) {
                reject(error);
            }
        });
        req.on('error', reject);
    });
}

const server = http.createServer(async (req, res) => {
    setCORSHeaders(res);

    const parsedUrl = url.parse(req.url, true);
    const pathname = parsedUrl.pathname;
    const method = req.method;

    console.log(`${new Date().toLocaleTimeString()} - ${method} ${pathname}`);

    if (method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }

    try {
        if (pathname === '/api/register' && method === 'POST') {
            const { name, email, password } = await readBody(req);

            if (!name || !email || !password) {
                sendJSON(res, 400, { success: false, message: 'Всі поля обов\'язкові' });
                return;
            }

            const normalizedEmail = email.toLowerCase().trim();
            const existing = await User.findOne({ email: normalizedEmail });

            if (existing) {
                sendJSON(res, 400, { success: false, message: 'Користувач з таким email вже існує' });
                return;
            }

            const newUser = await User.create({
                id: Date.now().toString(),
                name: name.trim(),
                email: normalizedEmail,
                password,
                createdAt: new Date()
            });

            sendJSON(res, 200, {
                success: true,
                message: 'Реєстрація успішна!',
                userId: newUser.id
            });
            return;
        }

        if (pathname === '/api/login' && method === 'POST') {
            const { email, password } = await readBody(req);

            const user = await User.findOne({
                email: email.toLowerCase().trim(),
                password
            });

            if (!user) {
                sendJSON(res, 401, { success: false, message: 'Невірний email або пароль' });
                return;
            }

            sendJSON(res, 200, {
                success: true,
                message: 'Вхід успішний!',
                user: toPublicUser(user)
            });
            return;
        }

        if (pathname === '/api/users' && method === 'GET') {
            const users = await User.find().sort({ createdAt: -1 });
            sendJSON(res, 200, {
                success: true,
                users: users.map(toPublicUser)
            });
            return;
        }

        if (pathname === '/api/users' && method === 'DELETE') {
            const result = await User.deleteMany({});
            sendJSON(res, 200, {
                success: true,
                message: 'База даних очищена',
                deletedCount: result.deletedCount
            });
            return;
        }

        sendJSON(res, 404, { success: false, message: 'Не знайдено' });
    } catch (error) {
        console.error('Помилка API:', error);
        sendJSON(res, 500, { success: false, message: 'Помилка сервера: ' + error.message });
    }
});

async function start() {
    try {
        await connectDB();
        await migrateFromJsonIfEmpty();

        server.listen(PORT, () => {
            console.log('Backend сервер запущено на http://localhost:' + PORT);
            console.log('Endpoints: POST /api/register, POST /api/login, GET /api/users, DELETE /api/users');
            console.log('База даних: MongoDB');
            console.log('Натисніть Ctrl+C для зупинки\n');
        });
    } catch (error) {
        console.error('Не вдалося підключитися до MongoDB:', error.message);
        console.error('Переконайтеся, що MongoDB запущено (mongodb://127.0.0.1:27017)');
        process.exit(1);
    }
}

start();
