document.addEventListener('DOMContentLoaded', () => {
    const notificationIcon = document.querySelector('.notification-icon');
    
    // Request permission for native push notifications
    if ("Notification" in window) {
        if (Notification.permission !== "granted" && Notification.permission !== "denied") {
            // We wait a few seconds so it doesn't immediately block the user on page load
            setTimeout(() => {
                Notification.requestPermission();
            }, 3000);
        }
    }

    // Mock Notification Data simulating updates
    const mockNotifications = [
        {
            title: "🌤️ Weather Alert",
            body: "Heavy rainfall expected tomorrow. Please cover your harvested crops.",
            delay: 15000 // 15 seconds
        },
        {
            title: "📈 Mandi Price Update",
            body: "Wheat prices at your local Mandi are up by ₹50/qtl today.",
            delay: 35000 // 35 seconds
        },
        {
            title: "🏛️ Govt Scheme Update",
            body: "The next installment of PM-KISAN will be credited this week. Check your status.",
            delay: 55000 // 55 seconds
        }
    ];

    function triggerNotification(title, body) {
        // Only show if the user hasn't toggled off notifications in profile (if we had that wired fully)
        // For demonstration, we will always show it if browser permission is granted.
        
        if ("Notification" in window && Notification.permission === "granted") {
            const notification = new Notification(title, {
                body: body,
                // Using a generic agriculture icon URL for the push notification
                icon: "https://cdn-icons-png.flaticon.com/512/2910/2910791.png"
            });

            notification.onclick = () => {
                window.focus();
                notification.close();
            };
        } else {
            // Fallback: In-app toast notification if native is blocked/denied
            if (typeof showToast === 'function') {
                showToast(`${title} - ${body}`);
            }
        }
    }

    // Schedule the simulated push notifications
    mockNotifications.forEach(notif => {
        setTimeout(() => {
            triggerNotification(notif.title, notif.body);
            
            // Add a red alert dot to the bell icon in the header
            if (notificationIcon) {
                notificationIcon.style.position = 'relative';
                let dot = notificationIcon.querySelector('.badge');
                if (!dot) {
                    dot = document.createElement('div');
                    dot.className = 'badge';
                    // Inline styles for the red dot
                    dot.style.cssText = 'position: absolute; top: -2px; right: -2px; width: 8px; height: 8px; background: #e74c3c; border-radius: 50%; box-shadow: 0 0 0 2px white; animation: pulse 2s infinite;';
                    notificationIcon.appendChild(dot);
                }
            }
        }, notif.delay);
    });

    // Handle clicking the notification bell in the app header
    if (notificationIcon) {
        notificationIcon.style.cursor = 'pointer';
        notificationIcon.addEventListener('click', () => {
            // Remove red dot indicating they checked it
            const dot = notificationIcon.querySelector('.badge');
            if (dot) dot.remove();

            if ("Notification" in window && Notification.permission === "default") {
                Notification.requestPermission().then(permission => {
                    if (permission === "granted" && typeof showToast === 'function') {
                        showToast('Push notifications enabled!');
                    }
                });
            } else {
                if (typeof showToast === 'function') {
                    showToast('You are caught up on all alerts!');
                }
            }
        });
    }

    // Add CSS for the red dot pulse animation dynamically
    const style = document.createElement('style');
    style.innerHTML = `
        @keyframes pulse {
            0% { transform: scale(1); box-shadow: 0 0 0 0 rgba(231, 76, 60, 0.7); }
            70% { transform: scale(1); box-shadow: 0 0 0 6px rgba(231, 76, 60, 0); }
            100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(231, 76, 60, 0); }
        }
    `;
    document.head.appendChild(style);
});
