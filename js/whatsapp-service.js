// WhatsApp Service - Handle WhatsApp messaging integration
// Supports Fonnte/Wablas API and mock sender for demo

class WhatsAppService {
    constructor() {
        this.apiUrl = '';
        this.apiKey = '';
        this.loadSettings();
    }

    // Load WhatsApp API settings from storage
    loadSettings() {
        const settings = storage.getAllData().settings;
        this.apiUrl = settings.whatsappApiUrl || '';
        this.apiKey = settings.whatsappApiKey || '';
    }

    // Send single message
    async sendMessage(phoneNumber, message, memberId = null) {
        // Log message to storage
        const messageLog = {
            memberId: memberId,
            phoneNumber: this.formatPhoneNumber(phoneNumber),
            messageType: 'custom',
            message: message,
            status: 'pending',
            scheduledTime: null,
            sentTime: null,
            errorMessage: null
        };

        const savedMessage = storage.create('whatsappMessages', messageLog);

        // Try to send via API if configured
        if (this.apiKey && this.apiUrl) {
            try {
                const result = await this.sendViaAPI(phoneNumber, message);
                if (result.success) {
                    storage.update('whatsappMessages', savedMessage.id, {
                        status: 'sent',
                        sentTime: new Date().toISOString()
                    });
                    return { success: true, messageId: savedMessage.id };
                } else {
                    throw new Error(result.error);
                }
            } catch (error) {
                storage.update('whatsappMessages', savedMessage.id, {
                    status: 'failed',
                    errorMessage: error.message
                });
                return { success: false, error: error.message };
            }
        } else {
            // Mock send for demo
            return this.mockSend(savedMessage.id, phoneNumber, message);
        }
    }

    // Send bulk messages
    async sendBulkMessages(recipients) {
        const results = [];
        for (const recipient of recipients) {
            const result = await this.sendMessage(
                recipient.phoneNumber,
                recipient.message,
                recipient.memberId
            );
            results.push({
                ...recipient,
                ...result
            });

            // Add small delay to avoid rate limiting
            await this.delay(1000);
        }
        return results;
    }

    // Send scheduled message
    scheduleMessage(phoneNumber, message, scheduledTime, memberId = null) {
        const messageLog = {
            memberId: memberId,
            phoneNumber: this.formatPhoneNumber(phoneNumber),
            messageType: 'custom',
            message: message,
            status: 'scheduled',
            scheduledTime: scheduledTime,
            sentTime: null,
            errorMessage: null
        };

        return storage.create('whatsappMessages', messageLog);
    }

    // Process scheduled messages
    async processScheduledMessages() {
        const messages = storage.getAll('whatsappMessages');
        const now = new Date();

        const dueMessages = messages.filter(msg =>
            msg.status === 'scheduled' &&
            new Date(msg.scheduledTime) <= now
        );

        for (const message of dueMessages) {
            await this.sendMessage(message.phoneNumber, message.message, message.memberId);
        }

        return dueMessages.length;
    }

    // Send via API (Fonnte/Wablas)
    async sendViaAPI(phoneNumber, message) {
        // This is a template for Fonnte API
        // Adjust according to your chosen WhatsApp API provider
        try {
            const response = await fetch(this.apiUrl, {
                method: 'POST',
                headers: {
                    'Authorization': this.apiKey,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    target: this.formatPhoneNumber(phoneNumber),
                    message: message
                })
            });

            const data = await response.json();

            if (response.ok) {
                return { success: true, data: data };
            } else {
                return { success: false, error: data.reason || 'Failed to send message' };
            }
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    // Mock send for demo purposes
    mockSend(messageId, phoneNumber, message) {
        console.log(`[MOCK WHATSAPP] Sending to ${phoneNumber}:`);
        console.log(message);
        console.log('---');

        // Simulate success after 1 second
        setTimeout(() => {
            storage.update('whatsappMessages', messageId, {
                status: 'sent',
                sentTime: new Date().toISOString()
            });
        }, 1000);

        return {
            success: true,
            messageId: messageId,
            mock: true,
            message: 'Message logged (demo mode - check console)'
        };
    }

    // Format phone number to international format
    formatPhoneNumber(phone) {
        // Remove all non-digits
        phone = phone.replace(/\D/g, '');

        // Add 62 prefix if Indonesian number
        if (phone.startsWith('0')) {
            phone = '62' + phone.substring(1);
        }

        // Add 62 if not present
        if (!phone.startsWith('62')) {
            phone = '62' + phone;
        }

        return phone;
    }

    // Message templates
    getTemplate(type, data = {}) {
        const templates = {
            welcome: `Halo ${data.name}! 👋

Selamat bergabung di ${data.gymName}! 

Member ID: ${data.memberCode}
Paket: ${data.planName}
Berlaku hingga: ${data.endDate}

Semoga perjalanan fitness Anda menyenangkan! 💪`,

            expiryReminder: `Halo ${data.name}! 🔔

Membership Anda akan berakhir dalam ${data.daysLeft} hari (${data.endDate}).

Segera lakukan perpanjangan agar tetap dapat menikmati fasilitas gym kami!

Hubungi kami untuk info lebih lanjut.`,

            paymentConfirmation: `Halo ${data.name}! ✅

Pembayaran Anda telah kami terima:

Nominal: Rp ${data.amount.toLocaleString('id-ID')}
Untuk: ${data.purpose}
Tanggal: ${data.date}

Terima kasih! 🙏`,

            classReminder: `Halo ${data.name}! 📅

Reminder: Kelas ${data.className} akan dimulai besok!

Hari: ${data.day}
Jam: ${data.time}
Trainer: ${data.trainerName}

Sampai jumpa! 💪`,

            birthday: `Selamat Ulang Tahun, ${data.name}! 🎉🎂

Semoga panjang umur, sehat selalu, dan semakin semangat menjalani gaya hidup sehat!

Dapatkan FREE 1 hari gym pass sebagai hadiah dari kami! 🎁

- ${data.gymName} Team`,

            religiousGreeting: `${data.greetingMessage}

Selamat merayakan kepada ${data.name} dan keluarga.

Semoga selalu dilimpahi berkah dan kesehatan. 🙏

- ${data.gymName} Team`
        };

        return templates[type] || '';
    }

    // Get message history
    getMessageHistory(memberId = null, limit = 50) {
        let messages = storage.getAll('whatsappMessages');

        if (memberId) {
            messages = messages.filter(msg => msg.memberId === memberId);
        }

        // Sort by created date descending
        messages.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        return messages.slice(0, limit);
    }

    // Get message statistics
    getStatistics() {
        const messages = storage.getAll('whatsappMessages');

        return {
            total: messages.length,
            sent: messages.filter(m => m.status === 'sent').length,
            failed: messages.filter(m => m.status === 'failed').length,
            pending: messages.filter(m => m.status === 'pending').length,
            scheduled: messages.filter(m => m.status === 'scheduled').length
        };
    }

    // Utility: delay function
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Create global instance
const whatsappService = new WhatsAppService();
