// API для роботи з користувачами (замість localStorage)
const API_URL = 'http://localhost:3000/api';

// Реєстрація користувача
async function registerUser(name, email, password) {
    try {
        const response = await fetch(`${API_URL}/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, email, password })
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        return result;
    } catch (error) {
        console.error('Помилка реєстрації:', error);
        return { 
            success: false, 
            message: 'Помилка підключення до сервера. Переконайтеся, що backend запущений (npm run backend)' 
        };
    }
}

// Вхід користувача
async function loginUser(email, password) {
    try {
        const response = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        
        if (result.success) {
            // Зберігаємо поточного користувача в localStorage
            localStorage.setItem('zooshop_current_user', JSON.stringify(result.user));
        }
        
        return result;
    } catch (error) {
        console.error('Помилка входу:', error);
        return { 
            success: false, 
            message: 'Помилка підключення до сервера. Переконайтеся, що backend запущений (npm run backend)' 
        };
    }
}

// Вихід користувача
function logoutUser() {
    localStorage.removeItem('zooshop_current_user');
    return { success: true, message: 'Ви вийшли з акаунту' };
}

// Отримати поточного користувача
function getCurrentUser() {
    const userStr = localStorage.getItem('zooshop_current_user');
    return userStr ? JSON.parse(userStr) : null;
}

// Перевірка, чи авторизований користувач
function isLoggedIn() {
    return getCurrentUser() !== null;
}

// Отримати всіх користувачів (для адміністратора)
async function getAllUsers() {
    try {
        const response = await fetch(`${API_URL}/users`);
        const result = await response.json();
        return result;
    } catch (error) {
        return { success: false, message: 'Помилка підключення до сервера' };
    }
}

// Очистити базу даних (для адміністратора)
async function clearAllUsers() {
    try {
        const response = await fetch(`${API_URL}/users`, { method: 'DELETE' });
        const result = await response.json();
        return result;
    } catch (error) {
        return { success: false, message: 'Помилка підключення до сервера' };
    }
}

