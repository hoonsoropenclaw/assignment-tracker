// === Utility Functions ===

// Format date for display
function formatDate(dateString) {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-TW', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Format date for input
function formatDateInput(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toISOString().slice(0, 16);
}

// Get relative time
function getRelativeTime(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const diff = date - now;
    
    if (diff < 0) {
        // Past
        const absDiff = Math.abs(diff);
        if (absDiff < 60000) return '剛剛';
        if (absDiff < 3600000) return Math.floor(absDiff / 60000) + ' 分鐘前';
        if (absDiff < 86400000) return Math.floor(absDiff / 3600000) + ' 小時前';
        if (absDiff < 604800000) return Math.floor(absDiff / 86400000) + ' 天前';
        return formatDate(dateString);
    } else {
        // Future
        if (diff < 60000) return '即將截止';
        if (diff < 3600000) return Math.floor(diff / 60000) + ' 分鐘後';
        if (diff < 86400000) return Math.floor(diff / 3600000) + ' 小時後';
        if (diff < 604800000) return Math.floor(diff / 86400000) + ' 天後';
        return formatDate(dateString);
    }
}

// Check if overdue
function isOverdue(dueDate) {
    if (!dueDate) return false;
    return new Date(dueDate) < new Date();
}

// Get deadline status
function getDeadlineStatus(dueDate) {
    if (!dueDate) return 'unknown';
    const now = new Date();
    const due = new Date(dueDate);
    const diff = due - now;
    
    if (diff < 0) return 'overdue';
    if (diff < 86400000) return 'urgent'; // < 24 hours
    if (diff < 172800000) return 'warning'; // < 48 hours
    return 'normal';
}

// Calculate level from score
function calculateLevel(score) {
    if (score === undefined || score === null || score === '') return '';
    const s = parseFloat(score);
    if (isNaN(s)) return '';
    if (s >= 90) return 'A';
    if (s >= 80) return 'B';
    if (s >= 70) return 'C';
    if (s >= 60) return 'D';
    return 'E';
}

// Show toast notification
function showToast(message, duration = 3000) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
    }, duration);
}

// Generate ID
function generateId(prefix = 'id') {
    return prefix + '_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

// Debounce function
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Get unique subjects from assignments
function getUniqueSubjects() {
    const assignments = getAssignments();
    const subjects = [...new Set(assignments.map(a => a.subject).filter(Boolean))];
    return subjects.sort();
}

// Render empty state
function renderEmptyState(icon, message) {
    return `
        <div class="empty-state">
            <div class="empty-state-icon">${icon}</div>
            <div class="empty-state-text">${message}</div>
        </div>
    `;
}

// Escape HTML
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Validate date range
function isValidDateRange(startDate, endDate) {
    return new Date(startDate) <= new Date(endDate);
}

// Get days remaining
function getDaysRemaining(dueDate) {
    if (!dueDate) return null;
    const now = new Date();
    const due = new Date(dueDate);
    const diff = due - now;
    return Math.ceil(diff / 86400000);
}

// Format score
function formatScore(score) {
    if (score === undefined || score === null || score === '') return '-';
    return parseFloat(score).toFixed(1);
}

// Get color for score
function getScoreColor(score) {
    if (score === undefined || score === null || score === '') return 'var(--gray-500)';
    const s = parseFloat(score);
    if (s >= 90) return 'var(--success)';
    if (s >= 80) return '#22c55e';
    if (s >= 70) return 'var(--warning)';
    if (s >= 60) return '#f97316';
    return 'var(--danger)';
}