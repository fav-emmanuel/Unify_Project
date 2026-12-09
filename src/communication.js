document.addEventListener('DOMContentLoaded', () => {
    // --- Initial Data ---
    const contacts = [
        {
            id: 1,
            name: 'Alex Morgan (Computer Science)',
            type: 'Student',
            avatar: 'AM',
            messages: [
                { sender: 'them', text: 'Hey! Are you attending the campus career fair tomorrow?', time: '09:15', status: 'Received' },
                { sender: 'me', text: 'Yes! I am planning to stop by in the afternoon.', time: '09:18', status: 'Delivered' }
            ]
        },
        {
            id: 2,
            name: 'Acme Tech Graduate Team',
            type: 'Company',
            avatar: 'AT',
            messages: [
                { sender: 'them', text: 'Hello! Thank you for connecting with us on Unify. Feel free to reach out if you have questions about our upcoming placement roles.', time: 'Yesterday', status: 'Received' }
            ]
        },
        {
            id: 3,
            name: 'Jordan Taylor (Student Society)',
            type: 'Student',
            avatar: 'JT',
            messages: [
                { sender: 'them', text: 'Did you see the alert for the upcoming student coding challenge?', time: '10:02', status: 'Received' }
            ]
        },
        {
            id: 4,
            name: 'Northstar Systems Recruiting',
            type: 'Company',
            avatar: 'NS',
            messages: [
                { sender: 'them', text: 'Hi there! We are hosting an open Q&A session for student applicants this Friday.', time: '2 days ago', status: 'Received' }
            ]
        }
    ];

    let messageNotifications = [
        { id: 101, text: 'Message delivered to Alex Morgan (Computer Science)', status: 'Sent & Delivered', time: '09:18', unread: true },
        { id: 102, text: 'New message received from Acme Tech Graduate Team', status: 'Received', time: 'Yesterday', unread: true }
    ];

    let eventNotifications = [
        {
            id: 201,
            title: 'Annual Graduate & Placement Career Fair',
            interest: 'Tech Placements',
            organizer: 'University Careers Service',
            date: '10 Dec 2026',
            time: 'Just now',
            unread: true
        },
        {
            id: 202,
            title: 'Winter Student Hackathon',
            interest: 'Software Engineering',
            organizer: 'Student Tech Society',
            date: '15 Dec 2026',
            time: '2 hours ago',
            unread: false
        }
    ];

    const sampleNewEvents = [
        { title: 'Employer CV Review & Interview Clinic', interest: 'Tech Placements', organizer: 'Careers & Employers Hub', date: '18 Dec 2026' },
        { title: 'Web Development & UI Design Workshop', interest: 'Software Engineering', organizer: 'Computing Society', date: '12 Jan 2027' },
        { title: '24-Hour Campus Coding Challenge', interest: 'Hackathons', organizer: 'Student Developers Club', date: '22 Jan 2027' }
    ];
    let sampleIndex = 0;

    let activeContactId = contacts[0].id;

    // --- DOM Elements ---
    const tabButtons = document.querySelectorAll('.tab-btn');
    const panels = document.querySelectorAll('.comm-panel');
    const contactListEl = document.getElementById('contact-list');
    const contactFilterEl = document.getElementById('contact-filter');
    const chatHeaderName = document.getElementById('active-contact-name');
    const chatHeaderRole = document.getElementById('active-contact-role');
    const deliveryIndicator = document.getElementById('delivery-indicator');
    const chatMessagesEl = document.getElementById('chat-messages');
    const messageForm = document.getElementById('message-form');
    const messageInput = document.getElementById('message-input');
    const messageNotifListEl = document.getElementById('message-notif-list');
    const eventNotifListEl = document.getElementById('event-notif-list');
    const notifBadgeEl = document.getElementById('notif-badge');
    const clearNotifsBtn = document.getElementById('clear-notifs-btn');
    const simulateEventBtn = document.getElementById('simulate-event-btn');

    // --- Tab Switching ---
    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            tabButtons.forEach(b => b.classList.remove('active'));
            panels.forEach(p => p.style.display = 'none');

            btn.classList.add('active');
            const targetId = btn.getAttribute('data-tab');
            document.getElementById(targetId).style.display = 'block';
        });
    });

    // --- Render Contacts ---
    function renderContacts(filter = 'all') {
        contactListEl.innerHTML = '';
        const filtered = filter === 'all' ? contacts : contacts.filter(c => c.type === filter);

        filtered.forEach(contact => {
            const li = document.createElement('li');
            li.className = `contact-item ${contact.id === activeContactId ? 'active' : ''}`;
            const badgeColor = contact.type === 'Company' ? '#d48ba8' : '#728671';
            const lastMsg = contact.messages[contact.messages.length - 1]?.text || 'No messages yet';

            li.innerHTML = `
                <div class="contact-avatar" style="background-color: ${badgeColor};">${contact.avatar}</div>
                <div class="contact-info">
                    <div class="contact-top">
                        <strong>${contact.name}</strong>
                        <span class="tag-badge" style="background-color: ${badgeColor}; font-size: 10px;">${contact.type}</span>
                    </div>
                    <p class="contact-preview">${lastMsg}</p>
                </div>
            `;

            li.addEventListener('click', () => {
                activeContactId = contact.id;
                renderContacts(contactFilterEl.value);
                renderActiveChat();
            });

            contactListEl.appendChild(li);
        });
    }

    // --- Render Active Chat ---
    function renderActiveChat() {
        const contact = contacts.find(c => c.id === activeContactId);
        if (!contact) return;

        chatHeaderName.textContent = contact.name;
        chatHeaderRole.textContent = contact.type;
        chatHeaderRole.style.backgroundColor = contact.type === 'Company' ? '#d48ba8' : '#728671';

        chatMessagesEl.innerHTML = '';
        contact.messages.forEach(msg => {
            const bubble = document.createElement('div');
            bubble.className = `msg-bubble ${msg.sender === 'me' ? 'msg-sent' : 'msg-received'}`;
            bubble.innerHTML = `
                <p>${msg.text}</p>
                <span class="msg-meta">${msg.time} • ${msg.status}</span>
            `;
            chatMessagesEl.appendChild(bubble);
        });

        chatMessagesEl.scrollTop = chatMessagesEl.scrollHeight;
    }

    // --- Send Message Handler ---
    messageForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = messageInput.value.trim();
        if (!text) return;

        const contact = contacts.find(c => c.id === activeContactId);
        const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        // 1. Add message in "Sending..." state
        const newMsg = { sender: 'me', text, time: now, status: 'Sending...' };
        contact.messages.push(newMsg);
        messageInput.value = '';
        deliveryIndicator.textContent = 'Sending message...';
        renderActiveChat();
        renderContacts(contactFilterEl.value);

        // 2. Log transit notification
        const notifId = Date.now();
        messageNotifications.unshift({
            id: notifId,
            text: `Sending message to ${contact.name}...`,
            status: 'In Transit',
            time: now,
            unread: true
        });
        renderNotifications();

        // 3. Confirm delivery after short delay
        setTimeout(() => {
            newMsg.status = 'Delivered';
            deliveryIndicator.textContent = 'Message Delivered ✓';
            renderActiveChat();

            const notif = messageNotifications.find(n => n.id === notifId);
            if (notif) {
                notif.text = `Message delivered to ${contact.name}`;
                notif.status = 'Sent & Delivered ✓';
            }
            renderNotifications();
        }, 700);

        // 4. Simulate realistic reply from Student or Company
        setTimeout(() => {
            const replyText = contact.type === 'Company'
                ? 'Thanks for reaching out! A member of our team will follow up with you shortly.'
                : 'Got your message! Sounds good.';
            const replyTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

            contact.messages.push({ sender: 'them', text: replyText, time: replyTime, status: 'Received' });
            messageNotifications.unshift({
                id: Date.now() + 1,
                text: `New message received from ${contact.name}`,
                status: 'Received',
                time: replyTime,
                unread: true
            });

            renderActiveChat();
            renderContacts(contactFilterEl.value);
            renderNotifications();
        }, 1800);
    });

    // --- Render Notifications & Event Alerts ---
    function renderNotifications() {
        messageNotifListEl.innerHTML = '';
        messageNotifications.forEach(n => {
            const li = document.createElement('li');
            li.className = `notif-card ${n.unread ? 'unread' : ''}`;
            li.innerHTML = `
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <strong>${n.text}</strong>
                    <span class="tag-badge" style="background-color: var(--primary-color); font-size: 11px;">${n.status}</span>
                </div>
                <small style="color: #777;">${n.time}</small>
            `;
            messageNotifListEl.appendChild(li);
        });

        eventNotifListEl.innerHTML = '';
        eventNotifications.forEach(ev => {
            const li = document.createElement('li');
            li.className = `notif-card ${ev.unread ? 'unread' : ''}`;
            li.innerHTML = `
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <span class="tag-badge" style="background-color: #d48ba8; font-size: 11px;">Matches: ${ev.interest}</span>
                    <small style="color: #777;">${ev.time}</small>
                </div>
                <p style="margin: 8px 0 4px; font-weight: 700;">${ev.title}</p>
                <small style="color: #555;">Hosted by ${ev.organizer} • Event Date: ${ev.date}</small>
            `;
            eventNotifListEl.appendChild(li);
        });

        const unreadCount = messageNotifications.filter(n => n.unread).length + eventNotifications.filter(e => e.unread).length;
        notifBadgeEl.textContent = unreadCount;
        notifBadgeEl.style.display = unreadCount > 0 ? 'inline-block' : 'none';
    }

    // --- Simulate Relevant Event Creation ---
    simulateEventBtn.addEventListener('click', () => {
        const template = sampleNewEvents[sampleIndex % sampleNewEvents.length];
        sampleIndex++;

        eventNotifications.unshift({
            id: Date.now(),
            title: template.title,
            interest: template.interest,
            organizer: template.organizer,
            date: template.date,
            time: 'Just now',
            unread: true
        });

        renderNotifications();
    });

    clearNotifsBtn.addEventListener('click', () => {
        messageNotifications.forEach(n => n.unread = false);
        eventNotifications.forEach(e => e.unread = false);
        renderNotifications();
    });

    contactFilterEl.addEventListener('change', (e) => {
        renderContacts(e.target.value);
    });

    // --- Initial Render ---
    renderContacts();
    renderActiveChat();
    renderNotifications();
});
