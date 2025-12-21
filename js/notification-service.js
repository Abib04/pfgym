// Notification Service - Auto-notifications and reminders

class NotificationService {
    constructor() {
        this.init();
    }

    init() {
        // Check for notifications on page load
        this.checkAll();
    }

    // Check all notification triggers
    async checkAll() {
        await this.checkMembershipExpiry();
        await this.checkBirthdays();
        await this.checkHolidays();
        return { success: true, message: 'All checks completed' };
    }

    // Check for expiring memberships and send reminders
    async checkMembershipExpiry() {
        const settings = storage.getAllData().settings;
        if (!settings.autoSendReminders) return;

        const subscriptions = storage.getAll('subscriptions');
        const activeSubscriptions = subscriptions.filter(s => s.status === 'active');
        const today = new Date();
        const remindersSent = [];

        for (const subscription of activeSubscriptions) {
            const endDate = new Date(subscription.endDate);
            const daysLeft = Math.ceil((endDate - today) / (1000 * 60 * 60 * 24));

            // Check if we should send reminder (based on settings.reminderDays)
            if (settings.reminderDays.includes(daysLeft) && daysLeft >= 0) {
                // Check if reminder already sent today
                const alreadySent = await this.wasReminderSentToday(subscription.memberId, 'expiry');

                if (!alreadySent) {
                    await this.sendExpiryReminder(subscription, daysLeft);
                    remindersSent.push({
                        memberId: subscription.memberId,
                        daysLeft: daysLeft
                    });
                }
            }
        }

        return {
            success: true,
            count: remindersSent.length,
            reminders: remindersSent
        };
    }

    // Send expiry reminder to member
    async sendExpiryReminder(subscription, daysLeft) {
        const member = storage.getById('members', subscription.memberId);
        if (!member || !member.whatsappNumber) return;

        const plan = storage.getById('membershipPlans', subscription.planId);
        const settings = storage.getAllData().settings;

        const message = whatsappService.getTemplate('expiryReminder', {
            name: member.fullName,
            daysLeft: daysLeft,
            endDate: this.formatDate(subscription.endDate)
        });

        const result = await whatsappService.sendMessage(
            member.whatsappNumber,
            message,
            member.id
        );

        // Create notification
        this.createNotification({
            memberId: member.id,
            title: 'Membership Expiry Reminder Sent',
            message: `Reminder sent to ${member.fullName} - ${daysLeft} days left`,
            type: 'info'
        });

        return result;
    }

    // Check birthdays and send greetings
    async checkBirthdays() {
        const settings = storage.getAllData().settings;
        if (!settings.autoSendReminders) return;

        const members = storage.getAll('members');
        const today = new Date();
        const todayStr = this.formatDateMD(today);
        const birthdayMembers = [];

        for (const member of members) {
            if (member.status !== 'active' || !member.dateOfBirth) continue;

            const birthdayStr = this.formatDateMD(new Date(member.dateOfBirth));

            if (birthdayStr === todayStr) {
                // Check if greeting already sent today
                const alreadySent = await this.wasReminderSentToday(member.id, 'birthday');

                if (!alreadySent) {
                    await this.sendBirthdayGreeting(member);
                    birthdayMembers.push(member);
                }
            }
        }

        return {
            success: true,
            count: birthdayMembers.length,
            members: birthdayMembers.map(m => ({ id: m.id, name: m.fullName }))
        };
    }

    // Send birthday greeting
    async sendBirthdayGreeting(member) {
        if (!member.whatsappNumber) return;

        const settings = storage.getAllData().settings;
        const message = whatsappService.getTemplate('birthday', {
            name: member.fullName,
            gymName: settings.gymName
        });

        const result = await whatsappService.sendMessage(
            member.whatsappNumber,
            message,
            member.id
        );

        // Create notification
        this.createNotification({
            memberId: member.id,
            title: 'Birthday Greeting Sent',
            message: `Happy birthday message sent to ${member.fullName}`,
            type: 'success'
        });

        return result;
    }

    // Check for holidays and send greetings
    async checkHolidays() {
        return await holidayService.autoSendTodayGreetings();
    }

    // Create notification
    createNotification(data) {
        return storage.create('notifications', {
            userId: null,
            memberId: data.memberId || null,
            title: data.title,
            message: data.message,
            type: data.type || 'info',
            isRead: false
        });
    }

    // Get all notifications
    getNotifications(limit = 50, unreadOnly = false) {
        let notifications = storage.getAll('notifications');

        if (unreadOnly) {
            notifications = notifications.filter(n => !n.isRead);
        }

        // Sort by created date descending
        notifications.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        return notifications.slice(0, limit);
    }

    // Mark notification as read
    markAsRead(notificationId) {
        return storage.update('notifications', notificationId, { isRead: true });
    }

    // Mark all as read
    markAllAsRead() {
        const notifications = storage.getAll('notifications');
        notifications.forEach(n => {
            if (!n.isRead) {
                storage.update('notifications', n.id, { isRead: true });
            }
        });
        return { success: true, count: notifications.filter(n => !n.isRead).length };
    }

    // Delete notification
    deleteNotification(notificationId) {
        return storage.delete('notifications', notificationId);
    }

    // Check if reminder was already sent today
    async wasReminderSentToday(memberId, type) {
        const messages = storage.getAll('whatsappMessages');
        const today = this.formatDate(new Date());

        const sentToday = messages.find(msg =>
            msg.memberId === memberId &&
            msg.messageType === type &&
            msg.status === 'sent' &&
            msg.sentTime && this.formatDate(new Date(msg.sentTime)) === today
        );

        return !!sentToday;
    }

    // Get notification statistics
    getStatistics() {
        const notifications = storage.getAll('notifications');

        return {
            total: notifications.length,
            unread: notifications.filter(n => !n.isRead).length,
            byType: {
                info: notifications.filter(n => n.type === 'info').length,
                success: notifications.filter(n => n.type === 'success').length,
                warning: notifications.filter(n => n.type === 'warning').length,
                error: notifications.filter(n => n.type === 'error').length
            }
        };
    }

    // Format date to YYYY-MM-DD
    formatDate(date) {
        const d = new Date(date);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    // Format date to MM-DD (for birthday comparison)
    formatDateMD(date) {
        const d = new Date(date);
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${month}-${day}`;
    }

    // Run scheduled checks (can be called periodically)
    async runScheduledChecks() {
        console.log('Running scheduled notification checks...');

        const result = await this.checkAll();

        // Also process scheduled WhatsApp messages
        await whatsappService.processScheduledMessages();

        console.log('Scheduled checks completed', result);
        return result;
    }
}

// Create global instance
const notificationService = new NotificationService();

// Run checks every hour
setInterval(() => {
    notificationService.runScheduledChecks();
}, 60 * 60 * 1000); // 1 hour
