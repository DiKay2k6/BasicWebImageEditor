// ==========================================
// NOTIFICATION SYSTEM (Toast)
// ==========================================

const MAX_VISIBLE_TOASTS = 4;
const TOAST_STYLES = {
    info: { color: 'bg-[#F7F5F0] border-[#CFC8BB] border-l-4 border-l-[#C2410C] text-[#1F1B17]', icon: 'fa-info-circle text-[#C2410C]', duration: 3500 },
    success: { color: 'bg-[#F7F5F0] border-[#CFC8BB] border-l-4 border-l-[#15803D] text-[#1F1B17]', icon: 'fa-check-circle text-[#15803D]', duration: 3500 },
    warning: { color: 'bg-[#F7F5F0] border-[#CFC8BB] border-l-4 border-l-[#B45309] text-[#1F1B17]', icon: 'fa-exclamation-triangle text-[#B45309]', duration: 4500 },
    error: { color: 'bg-[#F7F5F0] border-[#CFC8BB] border-l-4 border-l-[#B91C1C] text-[#1F1B17]', icon: 'fa-exclamation-circle text-[#B91C1C]', duration: 6000 }
};

function getContainer() {
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        container.className = 'fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-[calc(100vw-2.5rem)]';
        container.setAttribute('aria-live', 'polite');
        document.body.appendChild(container);
    }
    return container;
}

export function showNotification(message, type = 'info') {
    const style = TOAST_STYLES[type] || TOAST_STYLES.info;
    const container = getContainer();

    // Không hiển thị lặp lại cùng một thông báo đang hiện
    const duplicate = [...container.children].find(
        (toast) => toast.dataset.message === message && !toast.dataset.closing
    );
    if (duplicate) return;

    while (container.children.length >= MAX_VISIBLE_TOASTS) {
        container.firstElementChild.remove();
    }

    const toast = document.createElement('div');
    toast.dataset.message = message;
    toast.setAttribute('role', type === 'error' ? 'alert' : 'status');
    toast.className = `flex items-center px-3.5 py-3 min-w-[280px] max-w-sm border rounded-xl shadow-[0_8px_24px_rgba(31,27,23,0.14)] transform transition-all duration-300 translate-y-2 opacity-0 ${style.color}`;

    const icon = document.createElement('i');
    icon.className = `fas ${style.icon} text-sm mr-2.5 shrink-0`;

    // Dùng textContent (không dùng innerHTML) để thông báo từ server không thể chèn HTML/script
    const text = document.createElement('div');
    text.className = 'text-xs font-medium leading-relaxed flex-1';
    text.textContent = message;

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'ml-3 text-[#8C8275] hover:text-[#1F1B17] focus:outline-none cursor-pointer';
    closeBtn.setAttribute('aria-label', 'Đóng thông báo');
    closeBtn.innerHTML = '<i class="fas fa-times"></i>';

    toast.append(icon, text, closeBtn);
    container.appendChild(toast);
    requestAnimationFrame(() => toast.classList.remove('translate-y-2', 'opacity-0'));

    const removeToast = () => {
        if (toast.dataset.closing) return;
        toast.dataset.closing = 'true';
        toast.classList.add('opacity-0', 'translate-x-full');
        setTimeout(() => toast.remove(), 300);
    };
    closeBtn.addEventListener('click', removeToast);
    setTimeout(removeToast, style.duration);
}
