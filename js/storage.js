// Storage.js - LocalStorage Manager for Gym Management System
// Handles all data persistence using browser localStorage

class GymStorage {
  constructor() {
    this.storageKey = 'gymManagementData';
    this.init();
  }

  // Initialize storage with default data if empty
  init() {
    if (!localStorage.getItem(this.storageKey)) {
      this.resetToDefaults();
    }
  }

  // Get all data from localStorage
  getAllData() {
    const data = localStorage.getItem(this.storageKey);
    return data ? JSON.parse(data) : this.getDefaultData();
  }

  // Save all data to localStorage
  saveAllData(data) {
    localStorage.setItem(this.storageKey, JSON.stringify(data));
  }

  // Generic CRUD operations
  getAll(entity) {
    const data = this.getAllData();
    return data[entity] || [];
  }

  getById(entity, id) {
    const items = this.getAll(entity);
    return items.find(item => item.id === parseInt(id));
  }

  create(entity, item) {
    const data = this.getAllData();
    if (!data[entity]) data[entity] = [];
    
    // Auto-increment ID
    const maxId = data[entity].length > 0 
      ? Math.max(...data[entity].map(i => i.id)) 
      : 0;
    
    item.id = maxId + 1;
    item.createdAt = new Date().toISOString();
    item.updatedAt = new Date().toISOString();
    
    data[entity].push(item);
    this.saveAllData(data);
    return item;
  }

  update(entity, id, updates) {
    const data = this.getAllData();
    const index = data[entity].findIndex(item => item.id === parseInt(id));
    
    if (index !== -1) {
      data[entity][index] = {
        ...data[entity][index],
        ...updates,
        updatedAt: new Date().toISOString()
      };
      this.saveAllData(data);
      return data[entity][index];
    }
    return null;
  }

  delete(entity, id) {
    const data = this.getAllData();
    data[entity] = data[entity].filter(item => item.id !== parseInt(id));
    this.saveAllData(data);
    return true;
  }

  // Search/Filter operations
  search(entity, query, fields = []) {
    const items = this.getAll(entity);
    if (!query) return items;
    
    query = query.toLowerCase();
    return items.filter(item => {
      return fields.some(field => {
        const value = item[field];
        return value && value.toString().toLowerCase().includes(query);
      });
    });
  }

  // Export data as JSON
  exportData() {
    const data = this.getAllData();
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `gym-data-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    
    URL.revokeObjectURL(url);
  }

  // Import data from JSON
  importData(jsonData) {
    try {
      const data = typeof jsonData === 'string' ? JSON.parse(jsonData) : jsonData;
      this.saveAllData(data);
      return true;
    } catch (error) {
      console.error('Import error:', error);
      return false;
    }
  }

  // Reset to default data
  resetToDefaults() {
    this.saveAllData(this.getDefaultData());
  }

  // Get default/sample data
  getDefaultData() {
    const now = new Date();
    
    return {
      users: [
        {
          id: 1,
          username: 'admin',
          password: 'admin123', // In production, this should be hashed
          fullName: 'Administrator',
          email: 'admin@gymsystem.com',
          phone: '081234567890',
          role: 'admin',
          isActive: true,
          createdAt: now.toISOString(),
          updatedAt: now.toISOString()
        }
      ],
      
      members: [
        {
          id: 1,
          memberCode: 'GYM001',
          fullName: 'Ahmad Ibrahim',
          email: 'ahmad@email.com',
          phone: '081234567890',
          whatsappNumber: '6281234567890',
          dateOfBirth: '1995-05-15',
          gender: 'male',
          religion: 'islam',
          address: 'Jl. Merdeka No. 123, Jakarta',
          emergencyContactName: 'Fatimah Ibrahim',
          emergencyContactPhone: '081234567891',
          photo: null,
          status: 'active',
          joinedDate: '2025-01-15',
          notes: 'Member aktif sejak awal tahun',
          createdAt: now.toISOString(),
          updatedAt: now.toISOString()
        },
        {
          id: 2,
          memberCode: 'GYM002',
          fullName: 'Maria Christina',
          email: 'maria@email.com',
          phone: '081234567892',
          whatsappNumber: '6281234567892',
          dateOfBirth: '1992-08-20',
          gender: 'female',
          religion: 'christian',
          address: 'Jl. Sudirman No. 45, Jakarta',
          emergencyContactName: 'John Christina',
          emergencyContactPhone: '081234567893',
          photo: null,
          status: 'active',
          joinedDate: '2025-02-01',
          notes: 'Fokus pada cardio training',
          createdAt: now.toISOString(),
          updatedAt: now.toISOString()
        },
        {
          id: 3,
          memberCode: 'GYM003',
          fullName: 'Ketut Wijaya',
          email: 'ketut@email.com',
          phone: '081234567894',
          whatsappNumber: '6281234567894',
          dateOfBirth: '1998-03-10',
          gender: 'male',
          religion: 'hindu',
          address: 'Jl. Gatot Subroto No. 78, Denpasar',
          emergencyContactName: 'Made Wijaya',
          emergencyContactPhone: '081234567895',
          photo: null,
          status: 'active',
          joinedDate: '2025-01-20',
          notes: 'Atlet yoga profesional',
          createdAt: now.toISOString(),
          updatedAt: now.toISOString()
        }
      ],
      
      membershipPlans: [
        {
          id: 1,
          planName: 'Daily Pass',
          description: 'Akses gym untuk 1 hari',
          durationDays: 1,
          price: 50000,
          features: 'Akses gym, Locker',
          isActive: true,
          createdAt: now.toISOString(),
          updatedAt: now.toISOString()
        },
        {
          id: 2,
          planName: 'Weekly Pass',
          description: 'Akses gym untuk 1 minggu',
          durationDays: 7,
          price: 250000,
          features: 'Akses gym, Locker, 1 Free Class',
          isActive: true,
          createdAt: now.toISOString(),
          updatedAt: now.toISOString()
        },
        {
          id: 3,
          planName: 'Monthly',
          description: 'Paket bulanan standar',
          durationDays: 30,
          price: 300000,
          features: 'Akses gym, Locker, Unlimited Classes',
          isActive: true,
          createdAt: now.toISOString(),
          updatedAt: now.toISOString()
        },
        {
          id: 4,
          planName: '3 Months',
          description: 'Paket 3 bulan dengan diskon',
          durationDays: 90,
          price: 800000,
          features: 'Akses gym, Locker, Unlimited Classes, 1 Free Personal Training',
          isActive: true,
          createdAt: now.toISOString(),
          updatedAt: now.toISOString()
        },
        {
          id: 5,
          planName: 'Annual',
          description: 'Paket tahunan premium',
          durationDays: 365,
          price: 2500000,
          features: 'Akses gym, Locker, Unlimited Classes, 5 Free Personal Training, Free Merchandise',
          isActive: true,
          createdAt: now.toISOString(),
          updatedAt: now.toISOString()
        }
      ],
      
      subscriptions: [
        {
          id: 1,
          memberId: 1,
          planId: 3,
          startDate: '2025-12-01',
          endDate: '2025-12-31',
          status: 'active',
          paymentAmount: 300000,
          paymentDate: '2025-12-01',
          notes: 'Pembayaran tunai',
          createdAt: now.toISOString(),
          updatedAt: now.toISOString()
        },
        {
          id: 2,
          memberId: 2,
          planId: 4,
          startDate: '2025-11-01',
          endDate: '2026-01-30',
          status: 'active',
          paymentAmount: 800000,
          paymentDate: '2025-11-01',
          notes: 'Transfer bank',
          createdAt: now.toISOString(),
          updatedAt: now.toISOString()
        }
      ],
      
      trainers: [
        {
          id: 1,
          userId: null,
          fullName: 'John Fitness',
          email: 'john@gym.com',
          phone: '081234567896',
          specialization: 'Weight Training, Bodybuilding',
          certification: 'Certified Personal Trainer (CPT), Sports Nutrition Specialist',
          photo: null,
          hireDate: '2024-01-15',
          status: 'active',
          bio: 'Trainer berpengalaman 10 tahun di bidang weight training dan bodybuilding',
          createdAt: now.toISOString(),
          updatedAt: now.toISOString()
        },
        {
          id: 2,
          userId: null,
          fullName: 'Sarah Yoga',
          email: 'sarah@gym.com',
          phone: '081234567897',
          specialization: 'Yoga, Pilates, Flexibility Training',
          certification: 'RYT-200 Yoga Instructor, Pilates Certified',
          photo: null,
          hireDate: '2024-03-01',
          status: 'active',
          bio: 'Instruktur yoga bersertifikat internasional dengan pengalaman 8 tahun',
          createdAt: now.toISOString(),
          updatedAt: now.toISOString()
        }
      ],
      
      classes: [
        {
          id: 1,
          className: 'Yoga Morning',
          description: 'Kelas yoga untuk memulai hari dengan energi positif',
          category: 'Yoga',
          maxCapacity: 20,
          durationMinutes: 60,
          isActive: true,
          createdAt: now.toISOString(),
          updatedAt: now.toISOString()
        },
        {
          id: 2,
          className: 'HIIT Training',
          description: 'High Intensity Interval Training untuk pembakaran kalori maksimal',
          category: 'Cardio',
          maxCapacity: 15,
          durationMinutes: 45,
          isActive: true,
          createdAt: now.toISOString(),
          updatedAt: now.toISOString()
        },
        {
          id: 3,
          className: 'Zumba Dance',
          description: 'Olahraga menyenangkan dengan gerakan tari latin',
          category: 'Dance',
          maxCapacity: 25,
          durationMinutes: 60,
          isActive: true,
          createdAt: now.toISOString(),
          updatedAt: now.toISOString()
        }
      ],
      
      classSchedules: [
        {
          id: 1,
          classId: 1,
          trainerId: 2,
          dayOfWeek: 'monday',
          startTime: '06:00',
          endTime: '07:00',
          isActive: true,
          createdAt: now.toISOString(),
          updatedAt: now.toISOString()
        },
        {
          id: 2,
          classId: 2,
          trainerId: 1,
          dayOfWeek: 'wednesday',
          startTime: '18:00',
          endTime: '18:45',
          isActive: true,
          createdAt: now.toISOString(),
          updatedAt: now.toISOString()
        },
        {
          id: 3,
          classId: 3,
          trainerId: 2,
          dayOfWeek: 'friday',
          startTime: '19:00',
          endTime: '20:00',
          isActive: true,
          createdAt: now.toISOString(),
          updatedAt: now.toISOString()
        }
      ],
      
      attendance: [
        {
          id: 1,
          memberId: 1,
          checkInTime: '2025-12-16T08:30:00',
          checkOutTime: '2025-12-16T10:15:00',
          notes: 'Weight training session',
          createdAt: now.toISOString(),
          updatedAt: now.toISOString()
        },
        {
          id: 2,
          memberId: 2,
          checkInTime: '2025-12-16T18:00:00',
          checkOutTime: null,
          notes: 'HIIT class',
          createdAt: now.toISOString(),
          updatedAt: now.toISOString()
        }
      ],
      
      payments: [
        {
          id: 1,
          memberId: 1,
          subscriptionId: 1,
          amount: 300000,
          paymentDate: '2025-12-01',
          paymentMethod: 'cash',
          paymentType: 'membership',
          referenceNumber: 'PAY-001-2025',
          status: 'paid',
          notes: 'Pembayaran membership bulanan',
          createdAt: now.toISOString(),
          updatedAt: now.toISOString()
        }
      ],
      
      religiousHolidays: [
        // Islam
        { id: 1, holidayName: 'Tahun Baru Islam 1447 H', religion: 'islam', holidayDate: '2025-06-26', year: 2025, greetingMessage: 'Selamat Tahun Baru Islam 1447 Hijriah! 🌙', isActive: true, createdAt: now.toISOString(), updatedAt: now.toISOString() },
        { id: 2, holidayName: 'Maulid Nabi Muhammad SAW', religion: 'islam', holidayDate: '2025-09-05', year: 2025, greetingMessage: 'Selamat Maulid Nabi Muhammad SAW. Semoga kita selalu dalam lindungan-Nya. 🌙', isActive: true, createdAt: now.toISOString(), updatedAt: now.toISOString() },
        { id: 3, holidayName: 'Isra Miraj', religion: 'islam', holidayDate: '2026-02-08', year: 2026, greetingMessage: 'Selamat memperingati Isra Miraj. Semoga kita selalu dalam berkah-Nya. 🌙', isActive: true, createdAt: now.toISOString(), updatedAt: now.toISOString() },
        { id: 4, holidayName: 'Idul Fitri', religion: 'islam', holidayDate: '2025-03-30', year: 2025, greetingMessage: 'Selamat Hari Raya Idul Fitri! Mohon maaf lahir dan batin. 🌙✨', isActive: true, createdAt: now.toISOString(), updatedAt: now.toISOString() },
        { id: 5, holidayName: 'Idul Adha', religion: 'islam', holidayDate: '2025-06-06', year: 2025, greetingMessage: 'Selamat Hari Raya Idul Adha! Taqabbalallahu minna wa minkum. 🐑', isActive: true, createdAt: now.toISOString(), updatedAt: now.toISOString() },
        
        // Christian/Catholic
        { id: 6, holidayName: 'Natal', religion: 'christian', holidayDate: '2025-12-25', year: 2025, greetingMessage: 'Selamat Hari Natal! Tuhan memberkati. 🎄⭐', isActive: true, createdAt: now.toISOString(), updatedAt: now.toISOString() },
        { id: 7, holidayName: 'Paskah', religion: 'christian', holidayDate: '2025-04-20', year: 2025, greetingMessage: 'Selamat Hari Paskah! 🐣', isActive: true, createdAt: now.toISOString(), updatedAt: now.toISOString() },
        { id: 8, holidayName: 'Kenaikan Yesus Kristus', religion: 'christian', holidayDate: '2025-05-29', year: 2025, greetingMessage: 'Selamat Hari Kenaikan Yesus Kristus! ⛪', isActive: true, createdAt: now.toISOString(), updatedAt: now.toISOString() },
        
        // Hindu
        { id: 9, holidayName: 'Nyepi', religion: 'hindu', holidayDate: '2025-03-29', year: 2025, greetingMessage: 'Selamat Hari Raya Nyepi! 🕉️', isActive: true, createdAt: now.toISOString(), updatedAt: now.toISOString() },
        { id: 10, holidayName: 'Galungan', religion: 'hindu', holidayDate: '2025-07-23', year: 2025, greetingMessage: 'Selamat Hari Raya Galungan! 🕉️', isActive: true, createdAt: now.toISOString(), updatedAt: now.toISOString() },
        { id: 11, holidayName: 'Kuningan', religion: 'hindu', holidayDate: '2025-08-02', year: 2025, greetingMessage: 'Selamat Hari Raya Kuningan! 🕉️', isActive: true, createdAt: now.toISOString(), updatedAt: now.toISOString() },
        
        // Buddha
        { id: 12, holidayName: 'Waisak', religion: 'buddha', holidayDate: '2025-05-12', year: 2025, greetingMessage: 'Selamat Hari Raya Waisak! ☸️', isActive: true, createdAt: now.toISOString(), updatedAt: now.toISOString() },
        
        // Confucius & National
        { id: 13, holidayName: 'Tahun Baru', religion: 'national', holidayDate: '2025-01-01', year: 2025, greetingMessage: 'Selamat Tahun Baru 2025! 🎉', isActive: true, createdAt: now.toISOString(), updatedAt: now.toISOString() },
        { id: 14, holidayName: 'Imlek', religion: 'confucius', holidayDate: '2025-01-29', year: 2025, greetingMessage: 'Selamat Tahun Baru Imlek! Gong Xi Fa Cai! 🧧', isActive: true, createdAt: now.toISOString(), updatedAt: now.toISOString() }
      ],
      
      whatsappMessages: [],
      
      notifications: [],
      
      settings: {
        gymName: 'FitZone Gym',
        gymPhone: '021-12345678',
        gymEmail: 'info@fitzonegym.com',
        gymAddress: 'Jl. Sehat No. 123, Jakarta Selatan',
        whatsappApiKey: '',
        whatsappApiUrl: '',
        autoSendGreetings: true,
        autoSendReminders: true,
        reminderDays: [7, 3, 1] // Days before expiry to send reminder
      }
    };
  }
}

// Create global instance
const storage = new GymStorage();
