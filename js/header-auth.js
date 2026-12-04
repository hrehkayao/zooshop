// Скрипт для обновления header с информацией о пользователе
document.addEventListener('DOMContentLoaded', function() {
    const authButtonsContainer = document.getElementById('auth-buttons');
    if (!authButtonsContainer) return;
    
    const currentUser = getCurrentUser();
    
    if (currentUser) {
        // Пользователь авторизован - показываем имя и кнопку выхода
        authButtonsContainer.innerHTML = `
            <span style="color:white;font-size:14px;margin-right:10px;">Привіт, ${currentUser.name}!</span>
            <button id="logout-btn" style="color:white;background:rgba(255,255,255,0.2);border:1px solid rgba(255,255,255,0.3);padding:8px 15px;border-radius:6px;font-size:14px;cursor:pointer;font-family:inherit;">Вихід</button>
        `;
        
        // Обработчик выхода
        document.getElementById('logout-btn').addEventListener('click', function() {
            if (confirm('Ви впевнені, що хочете вийти?')) {
                logoutUser();
                window.location.reload();
            }
        });
    } else {
        // Пользователь не авторизован - показываем кнопки входа и регистрации
        const currentPage = window.location.pathname.split('/').pop();
        const isLoginPage = currentPage === 'login.html';
        const isRegisterPage = currentPage === 'register.html';
        
        authButtonsContainer.innerHTML = `
            <a href="login.html" style="color:white;text-decoration:none;padding:8px 15px;${isLoginPage ? 'background:rgba(255,255,255,0.2);' : 'border:1px solid rgba(255,255,255,0.3);'}border-radius:6px;font-size:14px;">Вхід</a>
            <a href="register.html" style="color:white;text-decoration:none;padding:8px 15px;${isRegisterPage ? 'background:rgba(255,255,255,0.2);' : 'border:1px solid rgba(255,255,255,0.3);'}border-radius:6px;font-size:14px;">Реєстрація</a>
        `;
    }
});

