// Holiday Service - Handle religious holiday detection and greetings

class HolidayService {
    constructor() {
        this.currentDate = new Date();
    }

    // Get all holidays
    getAllHolidays() {
        return storage.getAll('religiousHolidays');
    }

    // Get holidays by religion
    getHolidaysByReligion(religion) {
        const holidays = this.getAllHolidays();
        return holidays.filter(h => h.religion === religion || h.religion === 'national');
    }

    // Get holidays for specific year
    getHolidaysByYear(year) {
        const holidays = this.getAllHolidays();
        return holidays.filter(h => h.year === year && h.isActive);
    }

    // Check if today is a holiday
    getTodayHolidays() {
        const today = this.formatDate(new Date());
        const holidays = this.getAllHolidays();
        return holidays.filter(h => h.holidayDate === today && h.isActive);
    }

    // Check upcoming holidays (next N days)
    getUpcomingHolidays(days = 7) {
        const holidays = this.getAllHolidays();
        const today = new Date();
        const futureDate = new Date(today);
        futureDate.setDate(futureDate.getDate() + days);

        return holidays.filter(h => {
            const holidayDate = new Date(h.holidayDate);
            return holidayDate >= today && holidayDate <= futureDate && h.isActive;
        }).sort((a, b) => new Date(a.holidayDate) - new Date(b.holidayDate));
    }

    // Get holiday by date
    getHolidayByDate(date) {
        const dateStr = this.formatDate(date);
        const holidays = this.getAllHolidays();
        return holidays.filter(h => h.holidayDate === dateStr && h.isActive);
    }

    // Send greeting to specific member
    async sendGreetingToMember(memberId, holiday) {
        const member = storage.getById('members', memberId);
        if (!member) return { success: false, error: 'Member not found' };

        const settings = storage.getAllData().settings;
        const message = whatsappService.getTemplate('religiousGreeting', {
            name: member.fullName,
            greetingMessage: holiday.greetingMessage,
            gymName: settings.gymName
        });

        return await whatsappService.sendMessage(
            member.whatsappNumber,
            message,
            memberId
        );
    }

    // Send greetings to all members of specific religion
    async sendGreetingsToReligion(religion, holiday) {
        const members = storage.getAll('members');
        const filteredMembers = members.filter(m =>
            m.religion === religion &&
            m.status === 'active' &&
            m.whatsappNumber
        );

        const settings = storage.getAllData().settings;
        const recipients = filteredMembers.map(member => ({
            memberId: member.id,
            phoneNumber: member.whatsappNumber,
            message: whatsappService.getTemplate('religiousGreeting', {
                name: member.fullName,
                greetingMessage: holiday.greetingMessage,
                gymName: settings.gymName
            })
        }));

        return await whatsappService.sendBulkMessages(recipients);
    }

    // Auto-send greetings for today's holidays
    async autoSendTodayGreetings() {
        const settings = storage.getAllData().settings;
        if (!settings.autoSendGreetings) {
            return { success: false, message: 'Auto-send greetings is disabled' };
        }

        const todayHolidays = this.getTodayHolidays();
        if (todayHolidays.length === 0) {
            return { success: true, message: 'No holidays today', sent: 0 };
        }

        let totalSent = 0;
        const results = [];

        for (const holiday of todayHolidays) {
            // Send to all members if national holiday
            if (holiday.religion === 'national') {
                const members = storage.getAll('members').filter(m =>
                    m.status === 'active' && m.whatsappNumber
                );

                const settings = storage.getAllData().settings;
                const recipients = members.map(member => ({
                    memberId: member.id,
                    phoneNumber: member.whatsappNumber,
                    message: whatsappService.getTemplate('religiousGreeting', {
                        name: member.fullName,
                        greetingMessage: holiday.greetingMessage,
                        gymName: settings.gymName
                    })
                }));

                const result = await whatsappService.sendBulkMessages(recipients);
                totalSent += result.filter(r => r.success).length;
                results.push({
                    holiday: holiday.holidayName,
                    religion: 'all',
                    sent: result.filter(r => r.success).length
                });
            } else {
                // Send to specific religion members
                const result = await this.sendGreetingsToReligion(holiday.religion, holiday);
                totalSent += result.filter(r => r.success).length;
                results.push({
                    holiday: holiday.holidayName,
                    religion: holiday.religion,
                    sent: result.filter(r => r.success).length
                });
            }
        }

        return {
            success: true,
            message: `Greetings sent for ${todayHolidays.length} holidays`,
            totalSent: totalSent,
            details: results
        };
    }

    // Schedule greetings for upcoming holidays
    scheduleUpcomingGreetings(days = 30) {
        const upcomingHolidays = this.getUpcomingHolidays(days);
        const scheduled = [];

        for (const holiday of upcomingHolidays) {
            // Schedule for the morning of the holiday (8 AM)
            const holidayDate = new Date(holiday.holidayDate);
            holidayDate.setHours(8, 0, 0, 0);

            // Get members of this religion
            let members = storage.getAll('members');

            if (holiday.religion !== 'national') {
                members = members.filter(m => m.religion === holiday.religion);
            }

            members = members.filter(m => m.status === 'active' && m.whatsappNumber);

            const settings = storage.getAllData().settings;

            for (const member of members) {
                const message = whatsappService.getTemplate('religiousGreeting', {
                    name: member.fullName,
                    greetingMessage: holiday.greetingMessage,
                    gymName: settings.gymName
                });

                const scheduledMsg = whatsappService.scheduleMessage(
                    member.whatsappNumber,
                    message,
                    holidayDate.toISOString(),
                    member.id
                );

                scheduled.push(scheduledMsg);
            }
        }

        return {
            success: true,
            holidaysScheduled: upcomingHolidays.length,
            messagesScheduled: scheduled.length,
            holidays: upcomingHolidays.map(h => ({
                name: h.holidayName,
                date: h.holidayDate,
                religion: h.religion
            }))
        };
    }

    // Add new holiday
    addHoliday(holidayData) {
        return storage.create('religiousHolidays', holidayData);
    }

    // Update holiday
    updateHoliday(id, updates) {
        return storage.update('religiousHolidays', id, updates);
    }

    // Delete holiday
    deleteHoliday(id) {
        return storage.delete('religiousHolidays', id);
    }

    // Get statistics
    getStatistics() {
        const holidays = this.getAllHolidays();
        const today = new Date();
        const currentYear = today.getFullYear();

        const stats = {
            total: holidays.length,
            thisYear: holidays.filter(h => h.year === currentYear).length,
            byReligion: {},
            upcoming: this.getUpcomingHolidays(30).length
        };

        // Count by religion
        const religions = ['islam', 'christian', 'catholic', 'hindu', 'buddha', 'confucius', 'national'];
        religions.forEach(religion => {
            stats.byReligion[religion] = holidays.filter(h => h.religion === religion).length;
        });

        return stats;
    }

    // Format date to YYYY-MM-DD
    formatDate(date) {
        const d = new Date(date);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    // Get days until holiday
    getDaysUntil(holidayDate) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const target = new Date(holidayDate);
        target.setHours(0, 0, 0, 0);

        const diffTime = target - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        return diffDays;
    }
}

// Create global instance
const holidayService = new HolidayService();
