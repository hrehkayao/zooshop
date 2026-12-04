// База данных пользователей (localStorage)
const DB_KEY = 'zooshop_users';
const CURRENT_USER_KEY = 'zooshop_current_user';

// Инициализация базы данных
function initDatabase() {
    if (!localStorage.getItem(DB_KEY)) {
        localStorage.setItem(DB_KEY, JSON.stringify([]));
    }
}

// Получить всех пользователей
function getUsers() {
    initDatabase();
    return JSON.parse(localStorage.getItem(DB_KEY)) || [];
}

// Сохранить пользователей
function saveUsers(users) {
    localStorage.setItem(DB_KEY, JSON.stringify(users));
}

// Регистрация нового пользователя
function registerUser(name, email, password) {
    const users = getUsers();
    
    // Проверка, существует ли пользователь с таким email
    if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
        return { success: false, message: 'Користувач з таким email вже існує' };
    }
    
    // Создание нового пользователя
    const newUser = {
        id: Date.now().toString(),
        name: name.trim(),
        email: email.toLowerCase().trim(),
        password: password, // В реальном приложении нужно хешировать пароль
        createdAt: new Date().toISOString()
    };
    
    users.push(newUser);
    saveUsers(users);
    
    return { success: true, message: 'Реєстрація успішна!', user: newUser };
}

// Вход пользователя
function loginUser(email, password) {
    const users = getUsers();
    const user = users.find(u => 
        u.email.toLowerCase() === email.toLowerCase() && 
        u.password === password
    );
    
    if (!user) {
        return { success: false, message: 'Невірний email або пароль' };
    }
    
    // Сохранить текущего пользователя
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify({
        id: user.id,
        name: user.name,
        email: user.email
    }));
    
    return { success: true, message: 'Вхід успішний!', user: user };
}

// Выход пользователя
function logoutUser() {
    localStorage.removeItem(CURRENT_USER_KEY);
    return { success: true, message: 'Ви вийшли з акаунту' };
}

// Получить текущего пользователя
function getCurrentUser() {
    const userStr = localStorage.getItem(CURRENT_USER_KEY);
    return userStr ? JSON.parse(userStr) : null;
}

// Проверка, авторизован ли пользователь
function isLoggedIn() {
    return getCurrentUser() !== null;
}

// Экспорт функций
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        registerUser,
        loginUser,
        logoutUser,
        getCurrentUser,
        isLoggedIn,
        getUsers
    };
}

