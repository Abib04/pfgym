-- Gym Management System Database Schema
-- Created: 2025-12-16

-- Drop tables if they exist (for clean install)
DROP TABLE IF EXISTS whatsapp_messages;
DROP TABLE IF EXISTS notifications;
DROP TABLE IF EXISTS payments;
DROP TABLE IF EXISTS class_enrollments;
DROP TABLE IF EXISTS class_schedules;
DROP TABLE IF EXISTS classes;
DROP TABLE IF EXISTS attendance;
DROP TABLE IF EXISTS member_subscriptions;
DROP TABLE IF EXISTS membership_plans;
DROP TABLE IF EXISTS members;
DROP TABLE IF EXISTS trainers;
DROP TABLE IF EXISTS religious_holidays;
DROP TABLE IF EXISTS users;

-- Users table (admin, staff, etc)
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(20),
    role ENUM('admin', 'staff', 'trainer') DEFAULT 'staff',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_username (username),
    INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Members table
CREATE TABLE members (
    id INT AUTO_INCREMENT PRIMARY KEY,
    member_code VARCHAR(20) UNIQUE NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100),
    phone VARCHAR(20) NOT NULL,
    whatsapp_number VARCHAR(20) NOT NULL,
    date_of_birth DATE,
    gender ENUM('male', 'female') NOT NULL,
    religion ENUM('islam', 'christian', 'catholic', 'hindu', 'buddha', 'confucius', 'other') DEFAULT 'islam',
    address TEXT,
    emergency_contact_name VARCHAR(100),
    emergency_contact_phone VARCHAR(20),
    photo VARCHAR(255),
    status ENUM('active', 'inactive', 'suspended') DEFAULT 'active',
    joined_date DATE NOT NULL,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_member_code (member_code),
    INDEX idx_phone (phone),
    INDEX idx_status (status),
    INDEX idx_religion (religion)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Membership Plans table
CREATE TABLE membership_plans (
    id INT AUTO_INCREMENT PRIMARY KEY,
    plan_name VARCHAR(100) NOT NULL,
    description TEXT,
    duration_days INT NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    features TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Member Subscriptions table
CREATE TABLE member_subscriptions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    member_id INT NOT NULL,
    plan_id INT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    status ENUM('active', 'expired', 'cancelled') DEFAULT 'active',
    payment_amount DECIMAL(10,2) NOT NULL,
    payment_date DATE NOT NULL,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (member_id) REFERENCES members(id) ON DELETE CASCADE,
    FOREIGN KEY (plan_id) REFERENCES membership_plans(id),
    INDEX idx_member (member_id),
    INDEX idx_status (status),
    INDEX idx_end_date (end_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Trainers table
CREATE TABLE trainers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100),
    phone VARCHAR(20),
    specialization VARCHAR(255),
    certification TEXT,
    photo VARCHAR(255),
    hire_date DATE,
    status ENUM('active', 'inactive') DEFAULT 'active',
    bio TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Classes table
CREATE TABLE classes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    class_name VARCHAR(100) NOT NULL,
    description TEXT,
    category VARCHAR(50),
    max_capacity INT DEFAULT 20,
    duration_minutes INT DEFAULT 60,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Class Schedules table
CREATE TABLE class_schedules (
    id INT AUTO_INCREMENT PRIMARY KEY,
    class_id INT NOT NULL,
    trainer_id INT,
    day_of_week ENUM('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday') NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE,
    FOREIGN KEY (trainer_id) REFERENCES trainers(id) ON DELETE SET NULL,
    INDEX idx_active (is_active),
    INDEX idx_day (day_of_week)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Class Enrollments table
CREATE TABLE class_enrollments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    schedule_id INT NOT NULL,
    member_id INT NOT NULL,
    enrollment_date DATE NOT NULL,
    status ENUM('enrolled', 'cancelled') DEFAULT 'enrolled',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (schedule_id) REFERENCES class_schedules(id) ON DELETE CASCADE,
    FOREIGN KEY (member_id) REFERENCES members(id) ON DELETE CASCADE,
    UNIQUE KEY unique_enrollment (schedule_id, member_id),
    INDEX idx_member (member_id),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Attendance table
CREATE TABLE attendance (
    id INT AUTO_INCREMENT PRIMARY KEY,
    member_id INT NOT NULL,
    check_in_time DATETIME NOT NULL,
    check_out_time DATETIME,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (member_id) REFERENCES members(id) ON DELETE CASCADE,
    INDEX idx_member (member_id),
    INDEX idx_check_in (check_in_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Payments table
CREATE TABLE payments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    member_id INT NOT NULL,
    subscription_id INT,
    amount DECIMAL(10,2) NOT NULL,
    payment_date DATE NOT NULL,
    payment_method ENUM('cash', 'transfer', 'credit_card', 'debit_card', 'e_wallet') NOT NULL,
    payment_type ENUM('membership', 'class', 'personal_training', 'other') DEFAULT 'membership',
    reference_number VARCHAR(100),
    status ENUM('paid', 'pending', 'failed', 'refunded') DEFAULT 'paid',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (member_id) REFERENCES members(id) ON DELETE CASCADE,
    FOREIGN KEY (subscription_id) REFERENCES member_subscriptions(id) ON DELETE SET NULL,
    INDEX idx_member (member_id),
    INDEX idx_payment_date (payment_date),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Religious Holidays table
CREATE TABLE religious_holidays (
    id INT AUTO_INCREMENT PRIMARY KEY,
    holiday_name VARCHAR(100) NOT NULL,
    religion ENUM('islam', 'christian', 'catholic', 'hindu', 'buddha', 'confucius', 'national') NOT NULL,
    holiday_date DATE NOT NULL,
    year INT NOT NULL,
    greeting_message TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_date (holiday_date),
    INDEX idx_religion (religion),
    INDEX idx_year (year)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- WhatsApp Messages table
CREATE TABLE whatsapp_messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    member_id INT,
    phone_number VARCHAR(20) NOT NULL,
    message_type ENUM('reminder', 'greeting', 'notification', 'custom') NOT NULL,
    message TEXT NOT NULL,
    status ENUM('pending', 'sent', 'failed', 'scheduled') DEFAULT 'pending',
    scheduled_time DATETIME,
    sent_time DATETIME,
    error_message TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (member_id) REFERENCES members(id) ON DELETE SET NULL,
    INDEX idx_member (member_id),
    INDEX idx_status (status),
    INDEX idx_scheduled (scheduled_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Notifications table
CREATE TABLE notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    member_id INT,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    type ENUM('info', 'warning', 'success', 'error') DEFAULT 'info',
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (member_id) REFERENCES members(id) ON DELETE CASCADE,
    INDEX idx_user (user_id),
    INDEX idx_read (is_read)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert default admin user (password: admin123)
INSERT INTO users (username, password, full_name, email, role) VALUES 
('admin', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Administrator', 'admin@gym.com', 'admin');

-- Insert sample membership plans
INSERT INTO membership_plans (plan_name, description, duration_days, price, features) VALUES
('Daily Pass', 'Akses gym untuk 1 hari', 1, 50000.00, 'Akses gym, Locker'),
('Weekly Pass', 'Akses gym untuk 1 minggu', 7, 250000.00, 'Akses gym, Locker, 1 Free Class'),
('Monthly', 'Paket bulanan standar', 30, 300000.00, 'Akses gym, Locker, Unlimited Classes'),
('3 Months', 'Paket 3 bulan dengan diskon', 90, 800000.00, 'Akses gym, Locker, Unlimited Classes, 1 Free Personal Training'),
('6 Months', 'Paket 6 bulan dengan diskon', 180, 1500000.00, 'Akses gym, Locker, Unlimited Classes, 2 Free Personal Training'),
('Annual', 'Paket tahunan premium', 365, 2500000.00, 'Akses gym, Locker, Unlimited Classes, 5 Free Personal Training, Free Merchandise');

-- Insert religious holidays for 2025
INSERT INTO religious_holidays (holiday_name, religion, holiday_date, year, greeting_message) VALUES
-- Islam
('Tahun Baru Islam 1447 H', 'islam', '2025-06-26', 2025, 'Selamat Tahun Baru Islam 1447 Hijriah! 🌙'),
('Maulid Nabi Muhammad SAW', 'islam', '2025-09-05', 2025, 'Selamat Maulid Nabi Muhammad SAW. Semoga kita selalu dalam lindungan-Nya. 🌙'),
('Isra Miraj', 'islam', '2026-02-08', 2026, 'Selamat memperingati Isra Miraj. Semoga kita selalu dalam berkah-Nya. 🌙'),
('Idul Fitri', 'islam', '2025-03-30', 2025, 'Selamat Hari Raya Idul Fitri! Mohon maaf lahir dan batin. 🌙✨'),
('Idul Adha', 'islam', '2025-06-06', 2025, 'Selamat Hari Raya Idul Adha! Taqabbalallahu minna wa minkum. 🐑'),
-- Christian/Catholic
('Natal', 'christian', '2025-12-25', 2025, 'Selamat Hari Natal! Tuhan memberkati. 🎄⭐'),
('Paskah', 'christian', '2025-04-20', 2025, 'Selamat Hari Paskah! 🐣'),
('Kenaikan Yesus Kristus', 'christian', '2025-05-29', 2025, 'Selamat Hari Kenaikan Yesus Kristus! ⛪'),
-- Hindu
('Nyepi', 'hindu', '2025-03-29', 2025, 'Selamat Hari Raya Nyepi! 🕉️'),
('Galungan', 'hindu', '2025-07-23', 2025, 'Selamat Hari Raya Galungan! 🕉️'),
('Kuningan', 'hindu', '2025-08-02', 2025, 'Selamat Hari Raya Kuningan! 🕉️'),
-- Buddha
('Waisak', 'buddha', '2025-05-12', 2025, 'Selamat Hari Raya Waisak! ☸️'),
-- National
('Tahun Baru', 'national', '2025-01-01', 2025, 'Selamat Tahun Baru 2025! 🎉'),
('Imlek', 'confucius', '2025-01-29', 2025, 'Selamat Tahun Baru Imlek! Gong Xi Fa Cai! 🧧');
