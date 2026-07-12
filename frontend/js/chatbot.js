document.addEventListener('DOMContentLoaded', () => {
    // Inject chatbot HTML structure
    const body = document.body;
    
    // Toggle Button
    const toggleBtn = document.createElement('div');
    toggleBtn.id = 'chatbot-toggle';
    toggleBtn.innerHTML = '<i class="fa-solid fa-comment-dots"></i>';
    body.appendChild(toggleBtn);

    // Chatbot Container
    const chatbotHTML = `
        <div id="chatbot-container" class="minimized">
            <div class="chatbot-header">
                <span><i class="fa-solid fa-robot"></i> Service Support Bot</span>
                <button id="chatbot-close"><i class="fa-solid fa-xmark"></i></button>
            </div>
            <div class="chatbot-messages" id="chatbot-messages">
                <div class="message bot">Hello! How can I help you today?</div>
            </div>
            <div class="chatbot-input">
                <input type="text" id="chatbot-input-field" placeholder="Type a message..." autocomplete="off">
                <button id="chatbot-send-btn"><i class="fa-solid fa-paper-plane"></i></button>
            </div>
        </div>
    `;
    
    const wrapper = document.createElement('div');
    wrapper.innerHTML = chatbotHTML;
    body.appendChild(wrapper.firstElementChild);

    // Logic Elements
    const container = document.getElementById('chatbot-container');
    const closeBtn = document.getElementById('chatbot-close');
    const messagesDiv = document.getElementById('chatbot-messages');
    const inputField = document.getElementById('chatbot-input-field');
    const sendBtn = document.getElementById('chatbot-send-btn');

    // Event Listeners
    toggleBtn.addEventListener('click', () => {
        container.classList.remove('minimized');
        toggleBtn.style.display = 'none';
        inputField.focus();
    });

    closeBtn.addEventListener('click', () => {
        container.classList.add('minimized');
        setTimeout(() => { toggleBtn.style.display = 'flex'; }, 300);
    });

    function addMessage(text, sender) {
        const msg = document.createElement('div');
        msg.className = `message ${sender}`;
        msg.textContent = text;
        messagesDiv.appendChild(msg);
        messagesDiv.scrollTop = messagesDiv.scrollHeight;
    }

    function handleUserInput() {
        const text = inputField.value.trim();
        if (!text) return;
        
        addMessage(text, 'user');
        inputField.value = '';

        // Simple Bot Logic
        setTimeout(() => {
            let reply = getBotResponse(text.toLowerCase());
            addMessage(reply, 'bot');
        }, 600);
    }

    sendBtn.addEventListener('click', handleUserInput);
    inputField.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleUserInput();
    });

    function getBotResponse(input) {
        // Sanitize input
        const cleanInput = input.trim().toLowerCase();
        
        // Exact matches / Greetings
        if (cleanInput === 'hi' || cleanInput === 'hello' || cleanInput === 'hey') {
            return 'Hi there! Are you looking for a home service today?';
        }
        
        // Service-related
        if (cleanInput.includes('service') || cleanInput.includes('services')) {
            return 'We offer various services including Plumbing, Electrical, Painting, Cleaning, AC Repair, Carpentry, and Pest Control. You can view all of them on the Services page.';
        }
        
        // Specific services
        if (cleanInput.includes('plumb') || cleanInput.includes('electric') || cleanInput.includes('clean') || cleanInput.includes('paint') || cleanInput.includes('ac ') || cleanInput.includes('pest')) {
            return 'Great! You can find specific providers for that service by going to your Dashboard and using the "Find Services" feature.';
        }

        // Booking-related
        if (cleanInput.includes('book') || cleanInput.includes('find') || cleanInput.includes('hire') || cleanInput.includes('schedule')) {
            return 'To book a service, head to the "Services" directory or login to your User Dashboard to search for available providers near you.';
        }

        // Payment and Cost
        if (cleanInput.includes('pay') || cleanInput.includes('cost') || cleanInput.includes('price') || cleanInput.includes('money')) {
            return 'Service pricing is upfront. After a provider accepts your booking, you can pay securely from your Dashboard using the new QR Payment Scanner.';
        }

        // Cancellations
        if (cleanInput.includes('cancel') || cleanInput.includes('delete') || cleanInput.includes('remove')) {
            return 'You can cancel pending bookings directly from the "My Bookings" tab in your User Dashboard.';
        }
        
        // Support/Help
        if (cleanInput.includes('help') || cleanInput.includes('support') || cleanInput.includes('issue') || cleanInput.includes('problem')) {
            return 'I can assist you with questions about booking, payments, cancellations, and finding services. What do you need help with?';
        }
        
        // Thank you / Bye
        if (cleanInput.includes('thank') || cleanInput.includes('thanks')) {
            return 'You are very welcome! Let me know if you need anything else.';
        }
        if (cleanInput.includes('bye') || cleanInput.includes('goodbye')) {
            return 'Goodbye! Have a great day!';
        }

        // Fallback
        return 'I am not sure I understand completely. Could you try rephrasing your question or using keywords like "book", "pay", or "services"?';
    }
});
