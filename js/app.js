// App.js - Main application utilities and global functions

// Authentication
class Auth {
    static login(username, password) {
        const users = storage.getAll('users');
        const user = users.find(u => u.username === username && u.password === password);

        if (user && user.isActive) {
            sessionStorage.setItem('currentUser', JSON.stringify(user));
            return { success: true, user: user };
        }

        return { success: false, error: 'Invalid username or password' };
    }

    static logout() {
        sessionStorage.removeItem('currentUser');
        window.location.href = 'index.html';
    }

    static getCurrentUser() {
        const userStr = sessionStorage.getItem('currentUser');
        return userStr ? JSON.parse(userStr) : null;
    }

    static isLoggedIn() {
        return true; // Always logged in
    }

    static requireAuth() {
        // No-op
        return;
    }

    static getCurrentUser() {
        return {
            fullName: 'Admin',
            username: 'admin',
            role: 'admin'
        };
    }
}



// UI Utilities
const UI = {
    // Show modal
    showModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('hidden');
            modal.style.display = 'flex';
        }
    },

    // Hide modal
    hideModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('hidden');
            modal.style.display = 'none';
        }
    },

    // Sidebar Toggle Logic
    toggleSidebar() {
        const sidebar = document.querySelector('.modern-sidebar');
        const overlay = document.querySelector('.sidebar-overlay');
        if (sidebar && overlay) {
            sidebar.classList.toggle('active');
            overlay.classList.toggle('active');
        }
    },

    initSidebar() {
        const toggleBtn = document.querySelector('.nav-toggle');
        const overlay = document.querySelector('.sidebar-overlay');

        if (toggleBtn) {
            toggleBtn.onclick = () => this.toggleSidebar();
        }

        if (overlay) {
            overlay.onclick = () => this.toggleSidebar();
        }

        // Close sidebar on navigation (link click) for mobile
        const navLinks = document.querySelectorAll('.modern-sidebar a');
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                if (window.innerWidth <= 1024) {
                    this.toggleSidebar();
                }
            });
        });
    },

    // Show toast notification
    showToast(message, type = 'info', duration = 3000) {
        const toast = document.createElement('div');
        toast.className = `alert alert-${type}`;
        toast.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 9999;
      min-width: 300px;
      animation: slideInRight 0.3s ease-out;
    `;
        toast.textContent = message;

        document.body.appendChild(toast);

        setTimeout(() => {
            toast.style.animation = 'fadeOut 0.3s ease-out';
            setTimeout(() => toast.remove(), 300);
        }, duration);
    },

    // Confirm dialog
    confirm(message, callback) {
        if (window.confirm(message)) {
            callback();
        }
    },

    // Format currency (IDR)
    formatCurrency(amount) {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(amount);
    },

    // Format date
    formatDate(dateStr) {
        if (!dateStr) return '-';
        const date = new Date(dateStr);
        return new Intl.DateTimeFormat('id-ID', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        }).format(date);
    },

    // Format datetime
    formatDateTime(dateStr) {
        if (!dateStr) return '-';
        const date = new Date(dateStr);
        return new Intl.DateTimeFormat('id-ID', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }).format(date);
    },

    // Format time
    formatTime(timeStr) {
        if (!timeStr) return '-';
        return timeStr.substring(0, 5); // HH:MM
    },

    // Get status badge HTML
    getStatusBadge(status) {
        const badges = {
            active: '<span class="badge badge-success">Active</span>',
            inactive: '<span class="badge badge-error">Inactive</span>',
            expired: '<span class="badge badge-error">Expired</span>',
            cancelled: '<span class="badge badge-error">Cancelled</span>',
            pending: '<span class="badge badge-warning">Pending</span>',
            paid: '<span class="badge badge-success">Paid</span>',
            sent: '<span class="badge badge-success">Sent</span>',
            failed: '<span class="badge badge-error">Failed</span>',
            scheduled: '<span class="badge badge-info">Scheduled</span>'
        };
        return badges[status] || `<span class="badge">${status}</span>`;
    },

    // Capitalize first letter
    capitalize(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    },

    // Truncate text
    truncate(str, maxLength = 50) {
        if (str.length <= maxLength) return str;
        return str.substring(0, maxLength) + '...';
    }
};

// Form validation
const FormValidator = {
    validateRequired(value, fieldName) {
        if (!value || value.trim() === '') {
            throw new Error(`${fieldName} is required`);
        }
    },

    validateEmail(email) {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!regex.test(email)) {
            throw new Error('Invalid email format');
        }
    },

    validatePhone(phone) {
        const regex = /^(\+62|62|0)[0-9]{9,12}$/;
        if (!regex.test(phone.replace(/\D/g, ''))) {
            throw new Error('Invalid phone number format');
        }
    },

    validateDate(date) {
        if (isNaN(Date.parse(date))) {
            throw new Error('Invalid date format');
        }
    },

    validateNumber(value, fieldName) {
        if (isNaN(value) || value < 0) {
            throw new Error(`${fieldName} must be a valid number`);
        }
    }
};



// Utility function to get religion label
function getReligionLabel(religion) {
    const labels = {
        islam: 'Islam',
        christian: 'Kristen',
        catholic: 'Katolik',
        hindu: 'Hindu',
        buddha: 'Buddha',
        confucius: 'Konghucu',
        other: 'Lainnya'
    };
    return labels[religion] || religion;
}

// Utility function to get day label (Indonesian)
function getDayLabel(day) {
    const labels = {
        monday: 'Senin',
        tuesday: 'Selasa',
        wednesday: 'Rabu',
        thursday: 'Kamis',
        friday: 'Jumat',
        saturday: 'Sabtu',
        sunday: 'Minggu'
    };
    return labels[day] || day;
}

// Utility function to get gender label
function getGenderLabel(gender) {
    const labels = {
        male: 'Laki-laki',
        female: 'Perempuan'
    };
    return labels[gender] || gender;
}

// Generate member code
function generateMemberCode() {
    const members = storage.getAll('members');
    const maxCode = members.length > 0
        ? Math.max(...members.map(m => parseInt(m.memberCode.replace('GYM', ''))))
        : 0;
    return 'GYM' + String(maxCode + 1).padStart(3, '0');
}

// Calculate days between dates
function daysBetween(date1, date2) {
    const d1 = new Date(date1);
    const d2 = new Date(date2);
    const diffTime = Math.abs(d2 - d1);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

// Check if subscription is active
function isSubscriptionActive(subscription) {
    const endDate = new Date(subscription.endDate);
    const today = new Date();
    return subscription.status === 'active' && endDate >= today;
}
