# 💪 Sistem Manajemen Gym - FitZone Gym

Sistem manajemen gym lengkap dengan integrasi WhatsApp untuk pengingat otomatis dan ucapan hari besar keagamaan.

## 🌟 Fitur Utama

### 1. **Manajemen Member**
- ✅ Pendaftaran member dengan data lengkap (termasuk agama)
- ✅ Filter berdasarkan status, agama, gender
- ✅ Tracking membership subscription
- ✅ Kirim WhatsApp langsung dari halaman member

### 2. **WhatsApp Integration** 🔥
- ✅ Kirim pesan individual ke member
- ✅ Kirim pesan bulk (filtered by religion, status, dll)
- ✅ Template pesan (welcome, reminder, birthday, dll)
- ✅ **Auto-send ucapan hari besar keagamaan** berdasarkan agama member
- ✅ Auto-reminder membership akan expired
- ✅ Message history dan tracking
- ✅ Scheduled messages

### 3. **Religious Holidays Management** 🎉
- ✅ Database hari besar untuk semua agama:
  - Islam (Idul Fitri, Idul Adha, Maulid, Isra Miraj, dll)
  - Kristen/Katolik (Natal, Paskah, Kenaikan Yesus)
  - Hindu (Nyepi, Galungan, Kuningan)
  - Buddha (Waisak)
  - Konghucu (Imlek)
- ✅ Auto-send greetings pada hari besar
- ✅ Filter member by religion untuk targeted messaging
- ✅ CRUD management hari besar

### 4. **Dashboard & Analytics**
- ✅ Real-time statistics
- ✅ Recent activity tracking
- ✅ Upcoming holidays display
- ✅ Expiring memberships alert

### 5. **System Settings**
- ✅ General gym information
- ✅ WhatsApp API configuration (Fonnte/Wablas)
- ✅ Notification preferences
- ✅ Data export/import (JSON)
- ✅ Reset/backup functionality

## 🚀 Cara Menggunakan

### 1. **Buka Aplikasi**
- Buka file `index.html` di browser
- Login dengan credentials:
  - Username: `admin`
  - Password: `admin123`

### 2. **Navigasi**
Gunakan sidebar untuk mengakses berbagai modul:
- 📊 Dashboard - Overview sistem
- 👥 Members - Kelola data member
- 💬 WhatsApp Messages - Kirim dan kelola pesan
- ⚙️ Settings - Konfigurasi sistem

### 3. **WhatsApp Integration Setup**
1. Buka **Settings** → WhatsApp API Settings
2. Masukkan API URL dan API Key dari provider:
   - **Fonnte**: https://api.fonnte.com/send
   - **Wablas**: https://console.wablas.com/
3. Klik "Test Connection" untuk verifikasi
4. **DEMO MODE**: Jika API belum dikonfigurasi, sistem akan berjalan dalam demo mode (pesan di-log ke console)

### 4. **Mengirim Ucapan Hari Besar**

#### Cara Manual:
1. Buka **WhatsApp Messages**
2. Klik "Send Holiday Greetings"
3. Sistem akan otomatis mendeteksi hari besar hari ini
4. Pesan akan dikirim ke member sesuai agamanya

#### Cara Otomatis:
1. Buka **Settings** → Notification Settings
2. Aktifkan "Auto-send Religious Holiday Greetings"
3. Sistem akan otomatis cek setiap jam dan kirim ucapan

### 5. **Menambah Member Baru**
1. Klik **Members** → Add New Member
2. Isi data lengkap (pastikan **agama** dan **WhatsApp number** terisi)
3. Member akan otomatis menerima ucapan sesuai hari besar agamanya

### 6. **Menambah Hari Besar Baru**
1. Buka **Settings** → Religious Holidays
2. Klik "Add Holiday"
3. Isi nama hari besar, agama, tanggal, dan pesan ucapan
4. Save

## 📱 Integrasi WhatsApp Provider

### Fonnte (Recommended untuk Indonesia)
```
API URL: https://api.fonnte.com/send
API Key: (dapatkan dari dashboard Fonnte)
Format: Bearer token
```

### Wablas
```
API URL: https://console.wablas.com/api/send-message
API Key: (dapatkan dari console Wablas)
```

## 💾 Data Storage

- **Menggunakan localStorage** (browser-based)
- Data tersimpan di browser client
- **Export/Import**: Bisa backup data dalam format JSON
- **Reset**: Bisa reset ke sample data default

## 🎯 Fitur Khusus

### Auto-Notification System
Sistem akan otomatis cek setiap jam untuk:
- ✅ Membership akan expired (7, 3, 1 hari sebelumnya)
- ✅ Birthday member
- ✅ Hari besar keagamaan
- ✅ Scheduled messages

### Message Templates
Template siap pakai untuk berbagai keperluan:
- Welcome message (member baru)
- Expiry reminder
- Birthday greeting
- Class reminder
- Payment confirmation
- **Religious greeting** (dengan placeholder agama)

### Bulk Messaging
Kirim pesan ke banyak member sekaligus dengan filter:
- All active members
- Filter by religion (Islam, Kristen, Hindu, dll)
- Expiring memberships
- Custom filter

## 📊 Sample Data

Sistem sudah include sample data:
- ✅ 3 sample members (berbeda agama)
- ✅ 5 membership plans
- ✅ 2 trainers
- ✅ 3 classes
- ✅ 14 hari besar (2025-2026)
- ✅ Sample attendance records

## 🎨 Tampilan

- ✅ **Modern & Responsive Design**
- ✅ **Dark Mode Support** (toggle di header)
- ✅ **Glassmorphism Effects**
- ✅ **Smooth Animations**
- ✅ **Mobile Friendly**

## 🔧 Technical Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Storage**: localStorage (browser)
- **No Database Required**: Perfect untuk demo atau gym skala kecil
- **No Dependencies**: Pure vanilla implementation

## 📝 Notes

- Untuk production, gunakan WhatsApp Business API yang proper
- Data tersimpan di localStorage browser (backup secara berkala)
- System time menggunakan waktu lokal browser
- Untuk gym skala besar, pertimbangkan implementasi dengan backend database

## 🆘 Troubleshooting

### Pesan WhatsApp tidak terkirim?
1. Pastikan API Key dan URL sudah benar
2. Cek format nomor WhatsApp (harus format internasional: 628xxx)
3. Lihat console browser untuk error messages
4. Dalam demo mode, pesan akan muncul di console

### Data hilang?
- Data tersimpan di localStorage browser
- Jangan clear browser cache jika ingin keep data
- Gunakan Export Data untuk backup

### Hari besar tidak muncul?
1. Cek tanggal sudah benar di Settings → Religious Holidays
2. Pastikan status "Active"
3. Sistem cek berdasarkan tanggal local

## 📧 Support

Untuk pertanyaan atau bantuan, hubungi administrator sistem.

---

**© 2025 FitZone Gym Management System**
Developed with ❤️ using modern web technologies
