document.addEventListener('DOMContentLoaded', () => {
    // Автоматическое создание виджета чата в документе
    const chatWidgetHTML = `
    <div id="ai-chat-widget" style="position: fixed; bottom: 20px; right: 20px; z-index: 1000; font-family: sans-serif;">
        <button id="ai-chat-toggle-btn" style="background: #007bff; color: white; border: none; border-radius: 50px; padding: 12px 20px; cursor: pointer; font-weight: bold; box-shadow: 0 4px 10px rgba(0,0,0,0.2); font-size: 14px;">🤖 AI Консультант</button>
        <div id="ai-chat-window" style="display: none; position: absolute; bottom: 60px; right: 0; width: 340px; height: 420px; background: white; border: 1px solid #ddd; border-radius: 12px; box-shadow: 0 5px 20px rgba(0,0,0,0.15); flex-direction: column; overflow: hidden;">
            <div style="background: #007bff; color: white; padding: 12px 15px; font-weight: bold; display: flex; justify-content: space-between; align-items: center;">
                <span>AI Консультант магазину</span>
                <button id="ai-chat-close-btn" style="background: none; border: none; color: white; cursor: pointer; font-size: 16px; line-height: 1;">✕</button>
            </div>
            <div id="ai-chat-messages" style="flex: 1; padding: 12px; overflow-y: auto; font-size: 14px; display: flex; flex-direction: column; gap: 8px;">
                <div style="background: #f1f3f5; color: #333; padding: 8px 12px; border-radius: 8px; align-self: flex-start; max-width: 80%;">Вітаю! Я ваш інтелектуальний помічник. Чим можу допомогти з вибором товарів?</div>
            </div>
            <div style="padding: 10px; border-top: 1px solid #eee; display: flex; gap: 6px; background: #fff;">
                <input type="text" id="ai-chat-input" placeholder="Напишіть запитання..." style="flex: 1; padding: 8px 12px; border: 1px solid #ccc; border-radius: 6px; outline: none; font-size: 14px;">
                <button id="ai-chat-send-btn" style="background: #007bff; color: white; border: none; padding: 8px 14px; border-radius: 6px; cursor: pointer; font-weight: bold;">➤</button>
            </div>
        </div>
    </div>
    `;

    document.body.insertAdjacentHTML('beforeend', chatWidgetHTML);

    const toggleBtn = document.getElementById('ai-chat-toggle-btn');
    const chatWindow = document.getElementById('ai-chat-window');
    const closeBtn = document.getElementById('ai-chat-close-btn');
    const sendBtn = document.getElementById('ai-chat-send-btn');
    const inputField = document.getElementById('ai-chat-input');
    const messagesContainer = document.getElementById('ai-chat-messages');

    toggleBtn.addEventListener('click', () => {
        chatWindow.style.display = (chatWindow.style.display === 'none' || chatWindow.style.display === '') ? 'flex' : 'none';
    });

    closeBtn.addEventListener('click', () => {
        chatWindow.style.display = 'none';
    });

    async function sendMessage() {
        const text = inputField.value.trim();
        if (!text) return;

        appendMessage(text, 'user');
        inputField.value = '';

        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: text })
            });

            const data = await response.json();
            if (data.reply) {
                appendMessage(data.reply, 'ai');
            } else {
                appendMessage('Вибачте, сталася помилка при отриманні відповіді.', 'ai');
            }
        } catch (err) {
            console.error(err);
            appendMessage('Не вдалося з’єднатися з сервером.', 'ai');
        }
    }

    function appendMessage(text, sender) {
        const msgDiv = document.createElement('div');
        msgDiv.textContent = text;
        msgDiv.style.padding = '8px 12px';
        msgDiv.style.borderRadius = '8px';
        msgDiv.style.maxWidth = '80%';
        msgDiv.style.wordBreak = 'break-word';

        if (sender === 'user') {
            msgDiv.style.background = '#007bff';
            msgDiv.style.color = 'white';
            msgDiv.style.alignSelf = 'flex-end';
        } else {
            msgDiv.style.background = '#f1f3f5';
            msgDiv.style.color = '#333';
            msgDiv.style.alignSelf = 'flex-start';
        }

        messagesContainer.appendChild(msgDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    sendBtn.addEventListener('click', sendMessage);
    inputField.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendMessage();
    });
});