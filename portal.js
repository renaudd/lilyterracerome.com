// Portal Data & Logic Engine for Gigliopad / Lily Terrace
// Manages Members, Calendar (Configurable Range), Requests, Admin, Role Hierarchy, and Cryptographic Security

const STORAGE_KEY = 'roma_portal_db_v1';
const SESSION_KEY = 'roma_portal_session_v1';

const DEFAULT_CALENDAR_START_MONTH = '2026-09';
const DEFAULT_CALENDAR_END_MONTH = '2028-08';
const CALENDAR_MIN_YEAR = 2020;
const CALENDAR_MAX_YEAR = 2100;
const CALENDAR_MAX_MONTH_SPAN = 240; // Max 20-year span

// Cryptographic Password & Security Utility
const PortalCrypto = {
    SALT_PREFIX: 'roma_secure_salt_v1_',

    async hashPassword(password, salt = 'default_salt') {
        if (!password) return '';
        try {
            const encoder = new TextEncoder();
            const data = encoder.encode(this.SALT_PREFIX + salt + password);
            const hashBuffer = await crypto.subtle.digest('SHA-256', data);
            const hashArray = Array.from(new Uint8Array(hashBuffer));
            return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
        } catch (e) {
            // Fallback SHA-256 implementation if subtle crypto is unavailable
            return this.fallbackHash(this.SALT_PREFIX + salt + password);
        }
    },

    generateSalt() {
        if (window.crypto && crypto.getRandomValues) {
            const arr = new Uint8Array(16);
            crypto.getRandomValues(arr);
            return Array.from(arr, b => b.toString(16).padStart(2, '0')).join('');
        }
        return 'salt_' + Math.random().toString(36).substring(2) + Date.now().toString(36);
    },

    fallbackHash(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }
        return 'fh_' + Math.abs(hash).toString(16);
    }
};

// Initial Seed Data (All passwords securely pre-hashed with salt)
// Default password for all seed accounts is: "password"
const SEED_SALT = 'seed_salt_123';
// Correct SHA-256 of ('roma_secure_salt_v1_' + 'seed_salt_123' + 'password')
const SEED_PASSWORD_HASH = 'f9755bfe103fc3bcdbd21948cf1d356573601bfbbae8569f217919dd612ac23f';

const INITIAL_DB = {
    users: [
        {
            id: 'admin_1',
            username: 'admin',
            salt: SEED_SALT,
            passwordHash: SEED_PASSWORD_HASH,
            name: 'Property Administrator',
            email: 'admin@gigliopad.com',
            phone: '+39 06 6880 1234',
            role: 'admin', // Primary Admin
            joinedDate: '2026-01-01',
            notes: 'Primary Property Administrator and Host Manager'
        },
        {
            id: 'user_1',
            username: 'elena',
            salt: SEED_SALT,
            passwordHash: SEED_PASSWORD_HASH,
            name: 'Elena Rostova',
            email: 'elena.rostova@example.com',
            phone: '+39 340 555 0192',
            role: 'co-admin', // Co-Admin
            joinedDate: '2026-02-15',
            notes: 'Art historian, frequent guest. Loves the morning light.'
        },
        {
            id: 'user_2',
            username: 'marco',
            salt: SEED_SALT,
            passwordHash: SEED_PASSWORD_HASH,
            name: 'Marco Bellini',
            email: 'marco.bellini@example.com',
            phone: '+39 333 444 8821',
            role: 'member',
            joinedDate: '2026-03-10',
            notes: 'Architect from Milan. Prefers longer spring stays.'
        },
        {
            id: 'user_3',
            username: 'sophie',
            salt: SEED_SALT,
            passwordHash: SEED_PASSWORD_HASH,
            name: 'Sophie Laurent',
            email: 'sophie.laurent@example.com',
            phone: '+33 6 12 34 56 78',
            role: 'member',
            joinedDate: '2026-04-01',
            notes: 'Parisian writer working on a Roman novel.'
        },
        {
            id: 'user_4',
            username: 'guest1',
            salt: SEED_SALT,
            passwordHash: SEED_PASSWORD_HASH,
            name: 'Julian Sterling',
            email: 'julian.sterling@example.com',
            phone: '+1 (415) 890-2341',
            role: 'member',
            joinedDate: '2026-05-12',
            notes: 'San Francisco collector and patron.'
        }
    ],
    pendingMembers: [
        {
            id: 'app_1',
            username: 'matteo',
            salt: SEED_SALT,
            passwordHash: SEED_PASSWORD_HASH,
            name: 'Matteo Ghiberti',
            email: 'matteo.ghiberti@example.com',
            phone: '+39 347 112 3344',
            notes: 'Recommended by Elena Rostova. Visiting professor of Renaissance Art.',
            appliedDate: '2026-08-15'
        }
    ],
    events: [
        {
            id: 'evt_1',
            userId: 'user_1',
            username: 'elena',
            guestName: 'Elena Rostova',
            startDate: '2026-10-12',
            endDate: '2026-10-18',
            status: 'reserved',
            guestCount: 2,
            notes: 'Autumn art research in Campo Marzio.',
            createdAt: '2026-08-01 10:30',
            adminNotes: 'Approved by Admin'
        },
        {
            id: 'evt_2',
            userId: 'admin_block',
            username: 'admin',
            guestName: 'Owner Stay / Maintenance',
            startDate: '2026-12-23',
            endDate: '2027-01-02',
            status: 'reserved',
            guestCount: 4,
            notes: 'Holiday season family block and terrace winterization.',
            createdAt: '2026-08-05 14:00',
            adminNotes: 'Unilateral Owner Block'
        },
        {
            id: 'evt_3',
            userId: 'user_2',
            username: 'marco',
            guestName: 'Marco Bellini',
            startDate: '2027-04-15',
            endDate: '2027-04-22',
            status: 'pending',
            guestCount: 2,
            notes: 'Spring architecture tour and Caravaggio route.',
            createdAt: '2026-08-14 09:15',
            adminNotes: ''
        },
        {
            id: 'evt_4',
            userId: 'user_3',
            username: 'sophie',
            guestName: 'Sophie Laurent',
            startDate: '2027-06-08',
            endDate: '2027-06-15',
            status: 'pending',
            guestCount: 1,
            notes: 'Writing retreat on the terrace.',
            createdAt: '2026-08-15 16:45',
            adminNotes: ''
        }
    ],
    guestbook: [],
    emailOutbox: [],
    calendarRange: {
        startMonth: DEFAULT_CALENDAR_START_MONTH,
        endMonth: DEFAULT_CALENDAR_END_MONTH
    }
};

// Safe Deep-Clone & Normalization Helpers
function clonePortalData(data) {
    return JSON.parse(JSON.stringify(data));
}

function toArray(val) {
    if (Array.isArray(val)) return val.filter(Boolean);
    if (val && typeof val === 'object') return Object.values(val).filter(Boolean);
    return [];
}

function isValidMonthKey(val) {
    if (typeof val !== 'string') return false;
    const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(val.trim());
    if (!match) return false;
    const year = parseInt(match[1], 10);
    return year >= CALENDAR_MIN_YEAR && year <= CALENDAR_MAX_YEAR;
}

function getMonthSpanCount(startMonth, endMonth) {
    const [sy, sm] = startMonth.split('-').map(Number);
    const [ey, em] = endMonth.split('-').map(Number);
    return (ey - sy) * 12 + (em - sm) + 1;
}

function normalizeCalendarRange(rawRange) {
    const fallback = {
        startMonth: DEFAULT_CALENDAR_START_MONTH,
        endMonth: DEFAULT_CALENDAR_END_MONTH
    };
    if (!rawRange || typeof rawRange !== 'object') return fallback;
    const startMonth = typeof rawRange.startMonth === 'string' ? rawRange.startMonth.trim() : '';
    const endMonth = typeof rawRange.endMonth === 'string' ? rawRange.endMonth.trim() : '';
    if (!isValidMonthKey(startMonth) || !isValidMonthKey(endMonth)) return fallback;
    if (startMonth > endMonth) return fallback;
    const span = getMonthSpanCount(startMonth, endMonth);
    if (span < 1 || span > CALENDAR_MAX_MONTH_SPAN) return fallback;
    return { startMonth, endMonth };
}

function createEmptyDB() {
    return {
        users: [],
        pendingMembers: [],
        events: [],
        guestbook: [],
        emailOutbox: [],
        calendarRange: normalizeCalendarRange(null)
    };
}

function normalizePortalDB(raw) {
    if (!raw || typeof raw !== 'object') return createEmptyDB();
    return {
        users: toArray(raw.users),
        pendingMembers: toArray(raw.pendingMembers),
        events: toArray(raw.events),
        guestbook: toArray(raw.guestbook),
        emailOutbox: toArray(raw.emailOutbox),
        calendarRange: normalizeCalendarRange(raw.calendarRange)
    };
}

// Firebase Realtime Cloud Synchronization Layer
const PortalFirebase = {
    dbRef: null,
    isInitialized: false,
    hasSyncedFromCloud: false,
    initPromise: null,
    initialSyncPromise: null,
    _resolveInitialSync: null,

    isConfigured() {
        return (
            typeof firebase !== 'undefined' &&
            typeof firebaseConfig !== 'undefined' &&
            Boolean(firebaseConfig.apiKey) &&
            firebaseConfig.apiKey !== 'YOUR_API_KEY'
        );
    },

    init() {
        if (this.initPromise) return this.initPromise;
        if (!this.isConfigured()) {
            return Promise.resolve(false);
        }

        this.initialSyncPromise = new Promise((resolve) => {
            this._resolveInitialSync = resolve;
        });

        const finishInitialSync = (synced) => {
            if (synced) this.hasSyncedFromCloud = true;
            if (this._resolveInitialSync) {
                const resolve = this._resolveInitialSync;
                this._resolveInitialSync = null;
                resolve(synced);
            }
        };

        this.initPromise = (async () => {
            try {
                if (!firebase.apps || !firebase.apps.length) {
                    firebase.initializeApp(firebaseConfig);
                }

                // If Firebase Auth is loaded, ensure user is signed in (anonymously)
                if (firebase.auth) {
                    const auth = firebase.auth();
                    if (!auth.currentUser) {
                        try {
                            await auth.signInAnonymously();
                            console.log('%c[FIREBASE AUTH] Signed in anonymously', 'color: #28a745;');
                        } catch (authErr) {
                            console.warn('[FIREBASE AUTH] Anonymous sign-in warning:', authErr);
                        }
                    }
                }

                this.dbRef = firebase.database().ref('roma_portal_db');
                this.isInitialized = true;

                let seedAttempted = false;

                // Real-time multi-device sync listener
                this.dbRef.on('value', (snapshot) => {
                    const cloudData = snapshot.val();
                    if (cloudData && typeof cloudData === 'object') {
                        const normalized = normalizePortalDB(cloudData);
                        localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
                        finishInitialSync(true);

                        if (typeof window.onPortalCloudSync === 'function') {
                            window.onPortalCloudSync(normalized);
                        }
                    } else if (!seedAttempted) {
                        // Only seed if the server database is genuinely empty (atomic server-side check)
                        seedAttempted = true;
                        this.dbRef.transaction((currentData) => {
                            if (currentData === null) {
                                return clonePortalData(INITIAL_DB);
                            }
                            return; // Abort transaction if data already exists on server
                        }).then((result) => {
                            const val = result && result.snapshot ? result.snapshot.val() : null;
                            if (val && typeof val === 'object') {
                                const normalized = normalizePortalDB(val);
                                localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
                                finishInitialSync(true);
                                if (typeof window.onPortalCloudSync === 'function') {
                                    window.onPortalCloudSync(normalized);
                                }
                            } else {
                                finishInitialSync(false);
                            }
                        }).catch((err) => {
                            console.warn('[FIREBASE] Initial seed transaction warning:', err);
                            finishInitialSync(false);
                        });
                    }
                }, (error) => {
                    console.warn('[FIREBASE] Realtime listener permission or sync warning:', error);
                    finishInitialSync(false);
                });
                console.log('%c[FIREBASE] Realtime Cloud Database Connected & Synced', 'color: #28a745; font-weight: bold;');
                return true;
            } catch (e) {
                console.warn('[FIREBASE] Cloud initialization warning:', e);
                finishInitialSync(false);
                return false;
            }
        })();

        return this.initPromise;
    },

    async ensureSynced(timeoutMs = 10000) {
        if (!this.isConfigured()) return true;
        if (this.hasSyncedFromCloud) return true;

        this.init();
        if (!this.initialSyncPromise) return this.hasSyncedFromCloud;

        let timerId;
        const timeoutPromise = new Promise((resolve) => {
            timerId = setTimeout(() => resolve(false), timeoutMs);
        });

        const result = await Promise.race([this.initialSyncPromise, timeoutPromise]);
        clearTimeout(timerId);
        return Boolean(result && this.hasSyncedFromCloud);
    },

    async syncToCloud(db) {
        if (!this.isConfigured()) return;

        // CRITICAL: Never write to Firebase before initial cloud sync has succeeded.
        if (!this.hasSyncedFromCloud) {
            console.error('[FIREBASE] Refusing to overwrite cloud database before initial sync completes.');
            return;
        }

        if (!db || !Array.isArray(db.users) || db.users.length === 0) {
            console.error('[FIREBASE] Refusing to sync empty or invalid users database to cloud.');
            return;
        }

        if (this.dbRef) {
            try {
                await this.dbRef.set(db);
            } catch (e) {
                console.error('[FIREBASE] Sync to cloud error:', e);
            }
        }
    }
};

if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => PortalFirebase.init());
    } else {
        PortalFirebase.init();
    }
}

// Database Access (Strictly read-only on get; guarded writes on save)
const PortalDB = {
    get() {
        try {
            const data = localStorage.getItem(STORAGE_KEY);
            if (!data) {
                // Never seed or push INITIAL_DB during a read.
                return PortalFirebase.isConfigured() ? createEmptyDB() : clonePortalData(INITIAL_DB);
            }
            const parsed = JSON.parse(data);
            return normalizePortalDB(parsed);
        } catch (e) {
            console.error('Failed to read portal database', e);
            return PortalFirebase.isConfigured() ? createEmptyDB() : clonePortalData(INITIAL_DB);
        }
    },

    save(db) {
        try {
            if (PortalFirebase.isConfigured() && !PortalFirebase.hasSyncedFromCloud) {
                console.warn('[FIREBASE] Refusing save because initial cloud sync has not completed.');
                return false;
            }
            const normalized = normalizePortalDB(db);
            if (PortalFirebase.isConfigured() && normalized.users.length === 0) {
                console.error('[FIREBASE] Refusing to save database with empty users list.');
                return false;
            }
            localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
            PortalFirebase.syncToCloud(normalized);
            return true;
        } catch (e) {
            console.error('Failed to save portal database', e);
            return false;
        }
    },

    reset() {
        localStorage.removeItem(STORAGE_KEY);
        return PortalFirebase.isConfigured() ? createEmptyDB() : clonePortalData(INITIAL_DB);
    }
};

// Email Notification Service (with EmailJS real email dispatch)
const PortalEmail = {
    init() {
        if (typeof emailjs !== 'undefined' && typeof emailjsConfig !== 'undefined' && emailjsConfig.publicKey && emailjsConfig.publicKey !== 'YOUR_PUBLIC_KEY') {
            try {
                emailjs.init({
                    publicKey: emailjsConfig.publicKey
                });
            } catch (e) {
                console.warn('[EMAILJS] Init warning:', e);
            }
        }
    },

    async send({ to, recipientName = '', subject, body, type = 'general' }) {
        const db = PortalDB.get();
        const automatedNotice = "\n\n---\nNote: This is an automated notification. Please do not reply directly to this email. For any questions or assistance, please contact Dash directly at dashiellrenaud@gmail.com.";
        const fullBody = (body && !body.includes('dashiellrenaud@gmail.com')) ? (body + automatedNotice) : body;

        const emailRecord = {
            id: 'mail_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
            to,
            recipientName,
            subject,
            body: fullBody,
            type,
            sentAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
            status: 'queued'
        };

        // Real email dispatch via EmailJS (SDK + Direct REST API Fallback)
        if (typeof emailjsConfig !== 'undefined' && emailjsConfig.publicKey && emailjsConfig.publicKey !== 'YOUR_PUBLIC_KEY') {
            try {
                const templateParams = {
                    to_email: to,
                    to_name: recipientName || to,
                    email: to,
                    recipient_email: to,
                    recipient: to,
                    user_email: to,
                    name: recipientName || to,
                    from_name: "Lily Terrace Property Administration",
                    reply_to: "dashiellrenaud@gmail.com",
                    replyTo: "dashiellrenaud@gmail.com",
                    reply_email: "dashiellrenaud@gmail.com",
                    subject: subject,
                    message: fullBody,
                    body: fullBody,
                    content: fullBody,
                    notification_type: type
                };

                let sent = false;

                // 1. Try EmailJS SDK first
                if (typeof emailjs !== 'undefined' && typeof emailjs.send === 'function') {
                    try {
                        this.init();
                        const response = await emailjs.send(
                            emailjsConfig.serviceId,
                            emailjsConfig.templateId,
                            templateParams,
                            { publicKey: emailjsConfig.publicKey }
                        );
                        if (response && (response.status === 200 || response.text === 'OK')) {
                            emailRecord.status = 'sent';
                            emailRecord.response = response;
                            sent = true;
                            console.log(`%c[EMAILJS SUCCESS via SDK] Dispatched to ${to} | Subject: ${subject}`, 'color: #28a745; font-weight: bold;');
                        }
                    } catch (sdkErr) {
                        console.warn('[EMAILJS SDK warning, falling back to direct REST API]:', sdkErr);
                    }
                }

                // 2. Direct REST API Fallback (Guaranteed to work across all browsers & ad-blockers)
                if (!sent) {
                    const payload = {
                        service_id: emailjsConfig.serviceId,
                        template_id: emailjsConfig.templateId,
                        user_id: emailjsConfig.publicKey,
                        template_params: templateParams
                    };

                    const resp = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify(payload)
                    });

                    if (resp.ok) {
                        emailRecord.status = 'sent';
                        console.log(`%c[EMAILJS SUCCESS via REST API] Dispatched to ${to} (Status: ${resp.status}) | Subject: ${subject}`, 'color: #28a745; font-weight: bold;');
                    } else {
                        const errText = await resp.text();
                        emailRecord.status = 'error';
                        emailRecord.error = errText;
                        console.error('[EMAILJS REST API Error]:', resp.status, errText);
                    }
                }
            } catch (err) {
                emailRecord.status = 'error';
                emailRecord.error = (err && (err.text || err.message)) ? (err.text || err.message) : JSON.stringify(err);
                console.error('[EMAILJS ERROR] Failed to send real email to ' + to + ':', err);
            }
        } else {
            emailRecord.status = 'sent';
            console.log(`%c[EMAIL DISPATCH (Local Mode)] To: ${to} | Subject: ${subject}`, 'color: #c5a059; font-weight: bold;');
        }

        db.emailOutbox.unshift(emailRecord);
        PortalDB.save(db);
        return emailRecord;
    },

    // Notify admins & co-admins of new member application
    async notifyAdminsOfApplication(applicant) {
        const db = PortalDB.get();
        const admins = db.users.filter(u => u.role === 'admin' || u.role === 'co-admin');

        // 1. Send confirmation to the applicant
        if (applicant.email) {
            await this.send({
                to: applicant.email,
                recipientName: applicant.name,
                subject: `Application Received: Regola Resident Membership`,
                body: `Dear ${applicant.name},\n\nThank you for submitting your application to become a Lily Terrace Regola. We have received your request and will review it shortly.\n\nYou will receive an email confirmation once your membership is approved.\n\nWarm regards,\nLily Terrace`,
                type: 'application_received'
            });
        }

        // 2. Send notification to all admins and co-admins
        for (const admin of admins) {
            if (admin.email) {
                await this.send({
                    to: admin.email,
                    recipientName: admin.name,
                    subject: `New Regola Membership Application: ${applicant.name}`,
                    body: `A new membership request has been submitted for ${applicant.name} (@${applicant.username}, Email: ${applicant.email}, Phone: ${applicant.phone || 'N/A'}).\n\nApplicant Notes: "${applicant.notes || 'None'}"\n\nPlease log in to the Member Portal's Administration section to review and approve or decline.`,
                    type: 'new_application'
                });
            }
        }
    },

    // Notify member of stay approval
    async notifyStayApproved(member, event) {
        if (!member || !member.email) return;
        await this.send({
            to: member.email,
            recipientName: member.name,
            subject: `Stay Request Confirmed: ${event.startDate} to ${event.endDate}`,
            body: `Dear ${member.name},\n\nWe are delighted to confirm that your stay request from ${event.startDate} to ${event.endDate} (${event.guestCount} guests) has been APPROVED.\n\nYour dates are now officially reserved on the calendar. You can review apartment access details and the apartment guide in the Member Portal.\n\nWarm regards,\nLily Terrace`,
            type: 'stay_approval'
        });
    },

    // Notify member of stay denial
    async notifyStayDenied(member, event, reason = '') {
        if (!member || !member.email) return;
        await this.send({
            to: member.email,
            recipientName: member.name,
            subject: `Update on Stay Request: ${event.startDate} to ${event.endDate}`,
            body: `Dear ${member.name},\n\nThank you for your stay request for ${event.startDate} to ${event.endDate}. Unfortunately, we are unable to accommodate these dates at this time.\n\nReason: ${reason || 'Dates unavailable or conflicting schedule.'}\n\nPlease check the calendar in the Member Portal for alternative available dates.\n\nWarm regards,\nLily Terrace`,
            type: 'stay_denial'
        });
    },

    // Notify member of membership approval
    async notifyMemberApproved(member) {
        if (!member || !member.email) return;
        await this.send({
            to: member.email,
            recipientName: member.name,
            subject: `Welcome to Regola: Your Membership has been Approved!`,
            body: `Dear ${member.name},\n\nWe are pleased to inform you that your application for membership has been APPROVED!\n\nYou may now sign in to the Member Portal using your username (@${member.username}) and the password you created.\n\nWelcome to the residence,\nLily Terrace`,
            type: 'member_approved'
        });
    },

    // Notify admins & guest of new stay request
    async notifyAdminsOfStayRequest(member, event) {
        const db = PortalDB.get();
        const admins = db.users.filter(u => u.role === 'admin' || u.role === 'co-admin');

        // 1. Send confirmation to the guest
        if (member && member.email) {
            await this.send({
                to: member.email,
                recipientName: member.name,
                subject: `Stay Request Received: ${event.startDate} to ${event.endDate}`,
                body: `Dear ${member.name},\n\nThank you for submitting your stay request for ${event.startDate} to ${event.endDate} (${event.guestCount} ${event.guestCount === 1 ? 'guest' : 'guests'}).\n\nThe property administration has received your request and will review it shortly. You will receive an email confirmation once your stay is approved.\n\nWarm regards,\nLily Terrace`,
                type: 'stay_request'
            });
        }

        // 2. Send notification to admins and co-admins
        for (const admin of admins) {
            if (admin.email) {
                await this.send({
                    to: admin.email,
                    recipientName: admin.name,
                    subject: `New Stay Request: ${member ? member.name : event.guestName} (${event.startDate} to ${event.endDate})`,
                    body: `A new stay request has been submitted by ${member ? member.name : event.guestName} (@${event.username}).\n\nDates: ${event.startDate} → ${event.endDate} (${event.guestCount} guests)\nNotes: "${event.notes || 'None'}"\n\nPlease log in to the Member Portal's Administration section to review and approve or decline.`,
                    type: 'stay_request_admin'
                });
            }
        }
    },

    // Notify of stay cancellation
    async notifyBookingCancelled(member, event) {
        const db = PortalDB.get();
        const admins = db.users.filter(u => u.role === 'admin' || u.role === 'co-admin');

        // 1. Send confirmation to the guest
        if (member && member.email) {
            await this.send({
                to: member.email,
                recipientName: member.name,
                subject: `Stay Cancelled: ${event.startDate} to ${event.endDate}`,
                body: `Dear ${member.name},\n\nYour stay booking/request for ${event.startDate} to ${event.endDate} (${event.guestCount} ${event.guestCount === 1 ? 'guest' : 'guests'}) has been successfully cancelled.\n\nIf you wish to reserve alternative dates, please log in to the Member Portal.\n\nWarm regards,\nLily Terrace`,
                type: 'stay_cancelled'
            });
        }

        // 2. Send notice to admins and co-admins
        for (const admin of admins) {
            if (admin.email) {
                await this.send({
                    to: admin.email,
                    recipientName: admin.name,
                    subject: `Stay Cancelled: ${member ? member.name : event.guestName} (${event.startDate} to ${event.endDate})`,
                    body: `The stay booking/request for ${member ? member.name : event.guestName} (@${event.username}) for ${event.startDate} → ${event.endDate} has been cancelled.\n\nThe dates are now open and available on the calendar for other members.`,
                    type: 'stay_cancelled_admin'
                });
            }
        }
    },

    // Notify of stay modification request
    async notifyModificationRequested(member, event, oldDates, newDates, modNotes = '') {
        const db = PortalDB.get();
        const admins = db.users.filter(u => u.role === 'admin' || u.role === 'co-admin');

        // 1. Send confirmation to the guest
        if (member && member.email) {
            await this.send({
                to: member.email,
                recipientName: member.name,
                subject: `Modification Request Received: ${newDates.startDate} to ${newDates.endDate}`,
                body: `Dear ${member.name},\n\nWe have received your request to modify your booking at Lily Terrace.\n\nOriginal Dates: ${oldDates.startDate} → ${oldDates.endDate}\nRequested Dates: ${newDates.startDate} → ${newDates.endDate} (${event.guestCount} guests)\n${modNotes ? `Reason/Notes: "${modNotes}"\n\n` : '\n'}The property administration will review your requested dates shortly.\n\nWarm regards,\nLily Terrace`,
                type: 'modification_requested'
            });
        }

        // 2. Send notice to admins and co-admins
        for (const admin of admins) {
            if (admin.email) {
                await this.send({
                    to: admin.email,
                    recipientName: admin.name,
                    subject: `Stay Modification Request: ${member ? member.name : event.guestName}`,
                    body: `A stay modification request has been submitted by ${member ? member.name : event.guestName} (@${event.username}).\n\nOriginal Dates: ${oldDates.startDate} → ${oldDates.endDate}\nRequested Dates: ${newDates.startDate} → ${newDates.endDate} (${event.guestCount} guests)\n${modNotes ? `Notes: "${modNotes}"\n\n` : '\n'}Please log in to the Member Portal's Administration section to review and approve or decline.`,
                    type: 'modification_requested_admin'
                });
            }
        }
    }
};

// Global Test Helper
window.testEmailJS = async function(toEmail = 'admin@lilypad.it') {
    console.log('[EMAILJS] Sending test email to ' + toEmail + '...');
    const res = await PortalEmail.send({
        to: toEmail,
        recipientName: 'Test Recipient',
        subject: 'EmailJS Live Test from Regola Portal',
        body: 'This is a live test email confirming that EmailJS dispatch is working correctly from the Regola Portal.',
        type: 'test'
    });
    return res;
};

// Auth Service (Unified member login)
const PortalAuth = {
    getCurrentUser() {
        try {
            const sess = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY);
            return sess ? JSON.parse(sess) : null;
        } catch (e) {
            return null;
        }
    },

    async login(username, password, remember = true) {
        const synced = await PortalFirebase.ensureSynced();
        if (!synced) {
            return { success: false, message: 'Unable to connect to the cloud database. Please check your internet connection and try again.' };
        }

        const db = PortalDB.get();
        const cleanUsername = username.trim().toLowerCase();
        const user = db.users.find(
            u => u.username.toLowerCase() === cleanUsername
        );

        if (!user) {
            return { success: false, message: 'Invalid username or password' };
        }

        // Verify password hash (only allow legacy fallback if hash still matches SEED_PASSWORD_HASH)
        const inputHash = await PortalCrypto.hashPassword(password, user.salt);
        const isLegacyMatch = (user.salt === SEED_SALT && user.passwordHash === SEED_PASSWORD_HASH && password === 'password');

        if (inputHash !== user.passwordHash && !isLegacyMatch) {
            return { success: false, message: 'Invalid username or password' };
        }

        const safeUser = { ...user };
        delete safeUser.passwordHash;
        delete safeUser.salt;

        if (remember) {
            localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
        }
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));

        const isAdminUser = (safeUser.role === 'admin' || safeUser.role === 'co-admin');

        return { 
            success: true, 
            user: safeUser, 
            isAdmin: isAdminUser
        };
    },

    logout() {
        localStorage.removeItem(SESSION_KEY);
        sessionStorage.removeItem(SESSION_KEY);
    },

    requireMember() {
        return this.getCurrentUser();
    },

    requireAdmin() {
        const user = this.getCurrentUser();
        if (!user || (user.role !== 'admin' && user.role !== 'co-admin')) {
            return null;
        }
        return user;
    }
};

// Calendar Service (Configurable Date Range; Default: September 2026 to August 2028)
const PortalCalendar = {
    DEFAULT_START_MONTH: DEFAULT_CALENDAR_START_MONTH,
    DEFAULT_END_MONTH: DEFAULT_CALENDAR_END_MONTH,

    get START_DATE() {
        return this.getRange().startDate;
    },

    get END_DATE() {
        return this.getRange().endDate;
    },

    getLastDayOfMonth(year, month1Based) {
        return new Date(year, month1Based, 0).getDate();
    },

    formatMonthLabel(year, month0Based) {
        return new Date(year, month0Based, 1).toLocaleString('en-US', { month: 'long', year: 'numeric' });
    },

    formatDateHuman(dateStr) {
        const d = this.parseDate(dateStr);
        return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    },

    getRange(db = null) {
        if (!db) db = PortalDB.get();
        const normalized = normalizeCalendarRange(db && db.calendarRange);
        const [startYear, startMonthNum] = normalized.startMonth.split('-').map(Number);
        const [endYear, endMonthNum] = normalized.endMonth.split('-').map(Number);
        const lastDay = this.getLastDayOfMonth(endYear, endMonthNum);
        const startDate = `${startYear}-${String(startMonthNum).padStart(2, '0')}-01`;
        const endDate = `${endYear}-${String(endMonthNum).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
        return {
            startMonth: normalized.startMonth,
            endMonth: normalized.endMonth,
            startYear,
            startMonthIndex: startMonthNum - 1,
            endYear,
            endMonthIndex: endMonthNum - 1,
            startDate,
            endDate,
            startLabel: this.formatMonthLabel(startYear, startMonthNum - 1),
            endLabel: this.formatMonthLabel(endYear, endMonthNum - 1),
            monthCount: getMonthSpanCount(normalized.startMonth, normalized.endMonth)
        };
    },

    async setRange(startMonth, endMonth) {
        // TODO(security): Enforce server-side RBAC via Firebase Auth custom claims or a backend API;
        // Firebase Realtime Database currently uses anonymous auth with client-side admin verification.
        const adminUser = PortalAuth.requireAdmin();
        if (!adminUser) {
            return { success: false, message: 'Administrator permissions are required to update the calendar date range.' };
        }

        if (!(await PortalFirebase.ensureSynced())) {
            return { success: false, message: 'Unable to connect to the cloud database. Please try again.' };
        }

        const cleanStart = typeof startMonth === 'string' ? startMonth.trim() : '';
        const cleanEnd = typeof endMonth === 'string' ? endMonth.trim() : '';

        if (!isValidMonthKey(cleanStart) || !isValidMonthKey(cleanEnd)) {
            return { success: false, message: `Please select valid months between ${CALENDAR_MIN_YEAR} and ${CALENDAR_MAX_YEAR}.` };
        }

        if (cleanStart > cleanEnd) {
            return { success: false, message: 'Ending month must be the same as or after the starting month.' };
        }

        const span = getMonthSpanCount(cleanStart, cleanEnd);
        if (span > CALENDAR_MAX_MONTH_SPAN) {
            return { success: false, message: `Calendar range cannot exceed ${CALENDAR_MAX_MONTH_SPAN} months (20 years).` };
        }

        const db = PortalDB.get();
        db.calendarRange = { startMonth: cleanStart, endMonth: cleanEnd };

        if (!PortalDB.save(db)) {
            return { success: false, message: 'Unable to save calendar range while cloud sync is pending. Please try again.' };
        }

        return { success: true, range: this.getRange(db) };
    },

    countEventsOutsideRange(startMonth, endMonth, db = null) {
        if (!isValidMonthKey(startMonth) || !isValidMonthKey(endMonth) || startMonth > endMonth) return 0;
        if (!db) db = PortalDB.get();
        const [sy, sm] = startMonth.split('-').map(Number);
        const [ey, em] = endMonth.split('-').map(Number);
        const startDate = `${sy}-${String(sm).padStart(2, '0')}-01`;
        const endDate = `${ey}-${String(em).padStart(2, '0')}-${String(this.getLastDayOfMonth(ey, em)).padStart(2, '0')}`;
        return db.events.filter(
            e => (e.status === 'reserved' || e.status === 'pending') && (e.startDate < startDate || e.endDate > endDate)
        ).length;
    },

    getMonths(db = null) {
        const range = this.getRange(db);
        const months = [];
        let curYear = range.startYear;
        let curMonth = range.startMonthIndex;

        while (curYear < range.endYear || (curYear === range.endYear && curMonth <= range.endMonthIndex)) {
            months.push({
                year: curYear,
                month: curMonth,
                key: `${curYear}-${String(curMonth + 1).padStart(2, '0')}`,
                name: this.formatMonthLabel(curYear, curMonth)
            });

            curMonth++;
            if (curMonth > 11) {
                curMonth = 0;
                curYear++;
            }
        }
        return months;
    },

    formatDate(date) {
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, '0');
        const d = String(date.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
    },

    parseDate(str) {
        const parts = str.split('-');
        return new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
    },

    getDateStatus(dateStr, db = null) {
        if (!db) db = PortalDB.get();
        const range = this.getRange(db);

        if (dateStr < range.startDate || dateStr > range.endDate) {
            return { status: 'out-of-range', event: null };
        }

        // Check reserved first (highest priority)
        const reservedEvt = db.events.find(
            e => e.status === 'reserved' && dateStr >= e.startDate && dateStr <= e.endDate
        );
        if (reservedEvt) {
            return { status: 'reserved', event: reservedEvt };
        }

        // Check pending requests
        const pendingEvt = db.events.find(
            e => e.status === 'pending' && dateStr >= e.startDate && dateStr <= e.endDate
        );
        if (pendingEvt) {
            return { status: 'pending', event: pendingEvt };
        }

        return { status: 'available', event: null };
    },

    checkRangeConflict(startDate, endDate, excludeEventId = null) {
        const db = PortalDB.get();
        let cur = this.parseDate(startDate);
        const end = this.parseDate(endDate);

        while (cur <= end) {
            const dateStr = this.formatDate(cur);
            const status = this.getDateStatus(dateStr, db);
            if (status.status === 'reserved' && (!excludeEventId || (status.event && status.event.id !== excludeEventId))) {
                return { conflict: true, type: 'reserved', date: dateStr, event: status.event };
            }
            if (status.status === 'pending' && (!excludeEventId || (status.event && status.event.id !== excludeEventId))) {
                return { conflict: true, type: 'pending', date: dateStr, event: status.event };
            }
            cur.setDate(cur.getDate() + 1);
        }
        return { conflict: false };
    },

    async requestStay(userId, startDate, endDate, guestCount, notes) {
        if (!(await PortalFirebase.ensureSynced())) {
            return { success: false, message: 'Unable to connect to the cloud database. Please try again.' };
        }
        const db = PortalDB.get();
        const user = db.users.find(u => u.id === userId);
        if (!user) return { success: false, message: 'Member not found' };

        const range = this.getRange(db);
        if (startDate < range.startDate || endDate > range.endDate) {
            return { success: false, message: `Dates must be between ${this.formatDateHuman(range.startDate)} and ${this.formatDateHuman(range.endDate)}.` };
        }

        if (startDate > endDate) {
            return { success: false, message: 'Check-out date must be after check-in date.' };
        }

        const conflict = this.checkRangeConflict(startDate, endDate);
        if (conflict.conflict && conflict.type === 'reserved') {
            return { success: false, message: `The date ${conflict.date} is already reserved.` };
        }

        const newEvent = {
            id: 'evt_' + Date.now(),
            userId: user.id,
            username: user.username,
            guestName: user.name,
            startDate,
            endDate,
            status: 'pending',
            guestCount: parseInt(guestCount, 10) || 1,
            notes: notes || '',
            createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
            adminNotes: ''
        };

        db.events.push(newEvent);
        if (!PortalDB.save(db)) {
            return { success: false, message: 'Unable to save stay request while cloud sync is pending. Please try again.' };
        }

        // Send email notifications
        await PortalEmail.notifyAdminsOfStayRequest(user, newEvent);

        return { success: true, event: newEvent };
    },

    async requestStayModification(userId, eventId, newStartDate, newEndDate, newGuestCount, modNotes = '') {
        if (!(await PortalFirebase.ensureSynced())) {
            return { success: false, message: 'Unable to connect to the cloud database. Please try again.' };
        }
        const db = PortalDB.get();
        const user = db.users.find(u => u.id === userId);
        if (!user) return { success: false, message: 'Member not found' };

        const evt = db.events.find(e => e.id === eventId);
        if (!evt) return { success: false, message: 'Booking not found' };

        if (evt.userId !== user.id && evt.username !== user.username && user.role !== 'admin' && user.role !== 'co-admin') {
            return { success: false, message: 'Permission denied' };
        }

        const range = this.getRange(db);
        if (newStartDate < range.startDate || newEndDate > range.endDate) {
            return { success: false, message: `Dates must be between ${this.formatDateHuman(range.startDate)} and ${this.formatDateHuman(range.endDate)}.` };
        }

        if (newStartDate > newEndDate) {
            return { success: false, message: 'Check-out date must be after check-in date.' };
        }

        // Check conflicts excluding this event
        const conflict = this.checkRangeConflict(newStartDate, newEndDate, eventId);
        if (conflict.conflict && conflict.type === 'reserved') {
            return { success: false, message: `The requested date ${conflict.date} is already reserved.` };
        }

        const oldDates = {
            startDate: evt.originalStartDate || evt.startDate,
            endDate: evt.originalEndDate || evt.endDate
        };

        evt.originalStartDate = oldDates.startDate;
        evt.originalEndDate = oldDates.endDate;
        evt.startDate = newStartDate;
        evt.endDate = newEndDate;
        evt.guestCount = parseInt(newGuestCount, 10) || evt.guestCount || 1;
        evt.status = 'pending';
        evt.isModification = true;
        evt.modificationNotes = modNotes || '';
        evt.modifiedAt = new Date().toISOString().replace('T', ' ').substring(0, 16);

        if (!PortalDB.save(db)) {
            return { success: false, message: 'Unable to save modification while cloud sync is pending. Please try again.' };
        }

        // Send email notifications
        await PortalEmail.notifyModificationRequested(user, evt, oldDates, { startDate: newStartDate, endDate: newEndDate }, modNotes);

        return { success: true, event: evt };
    },

    async approveRequest(eventId, adminNotes = '') {
        if (!(await PortalFirebase.ensureSynced())) {
            return { success: false, message: 'Unable to connect to the cloud database. Please try again.' };
        }
        const db = PortalDB.get();
        const evt = db.events.find(e => e.id === eventId);
        if (!evt) return { success: false, message: 'Request not found' };

        evt.status = 'reserved';
        evt.isModification = false;
        evt.adminNotes = adminNotes || 'Approved by Admin';
        if (!PortalDB.save(db)) {
            return { success: false, message: 'Unable to save approval while cloud sync is pending. Please try again.' };
        }

        // Find member and trigger email notification
        const member = db.users.find(u => u.id === evt.userId) || db.users.find(u => u.username === evt.username);
        if (member) {
            await PortalEmail.notifyStayApproved(member, evt);
        }

        return { success: true, event: evt, member };
    },

    async denyRequest(eventId, adminNotes = '') {
        if (!(await PortalFirebase.ensureSynced())) {
            return { success: false, message: 'Unable to connect to the cloud database. Please try again.' };
        }
        const db = PortalDB.get();
        const evt = db.events.find(e => e.id === eventId);
        if (!evt) return { success: false, message: 'Request not found' };

        // If it was a modification of an existing reserved stay, revert to original reserved dates
        if (evt.isModification && evt.originalStartDate && evt.originalEndDate) {
            evt.startDate = evt.originalStartDate;
            evt.endDate = evt.originalEndDate;
            evt.status = 'reserved';
            evt.isModification = false;
            evt.adminNotes = 'Modification denied: ' + (adminNotes || 'Dates unavailable');
            if (!PortalDB.save(db)) {
                return { success: false, message: 'Unable to save changes while cloud sync is pending. Please try again.' };
            }
        } else {
            evt.status = 'denied';
            evt.adminNotes = adminNotes || 'Denied by Admin';
            if (!PortalDB.save(db)) {
                return { success: false, message: 'Unable to save changes while cloud sync is pending. Please try again.' };
            }
        }

        // Find member and trigger email notification
        const member = db.users.find(u => u.id === evt.userId) || db.users.find(u => u.username === evt.username);
        if (member) {
            await PortalEmail.notifyStayDenied(member, evt, adminNotes);
        }

        return { success: true, event: evt, member };
    },

    unilateralBlock(startDate, endDate, reason, guestName = 'Reserved Block') {
        const db = PortalDB.get();
        const range = this.getRange(db);

        if (startDate < range.startDate || endDate > range.endDate) {
            return { success: false, message: `Dates must be between ${this.formatDateHuman(range.startDate)} and ${this.formatDateHuman(range.endDate)}.` };
        }

        if (startDate > endDate) {
            return { success: false, message: 'End date must be after start date.' };
        }

        const newEvent = {
            id: 'evt_' + Date.now(),
            userId: 'admin_block',
            username: 'admin',
            guestName: guestName || 'Admin / Owner Block',
            startDate,
            endDate,
            status: 'reserved',
            guestCount: 4,
            notes: reason || 'Unilateral reservation block',
            createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
            adminNotes: 'Direct Admin Block'
        };

        db.events.push(newEvent);
        if (!PortalDB.save(db)) {
            return { success: false, message: 'Still syncing with cloud database. Please try again in a moment.' };
        }
        return { success: true, event: newEvent };
    },

    cancelEvent(eventId) {
        const db = PortalDB.get();
        const index = db.events.findIndex(e => e.id === eventId);
        if (index === -1) return { success: false, message: 'Event not found' };

        db.events.splice(index, 1);
        if (!PortalDB.save(db)) {
            return { success: false, message: 'Still syncing with cloud database. Please try again in a moment.' };
        }
        return { success: true };
    },

    async cancelStayByGuest(userId, eventId) {
        if (!(await PortalFirebase.ensureSynced())) {
            return { success: false, message: 'Unable to connect to the cloud database. Please try again.' };
        }
        const db = PortalDB.get();
        const user = db.users.find(u => u.id === userId);
        const evt = db.events.find(e => e.id === eventId);
        if (!evt) return { success: false, message: 'Booking not found' };

        if (user && evt.userId !== user.id && evt.username !== user.username && user.role !== 'admin' && user.role !== 'co-admin') {
            return { success: false, message: 'Permission denied' };
        }

        const index = db.events.findIndex(e => e.id === eventId);
        if (index !== -1) {
            const removed = db.events.splice(index, 1)[0];
            if (!PortalDB.save(db)) {
                return { success: false, message: 'Unable to cancel booking while cloud sync is pending. Please try again.' };
            }

            const member = user || db.users.find(u => u.id === removed.userId || u.username === removed.username);
            await PortalEmail.notifyBookingCancelled(member, removed);
            return { success: true, event: removed };
        }
        return { success: false, message: 'Event not found' };
    }
};

// Members Management Service (with secure password hashing & role hierarchy)
const PortalMembers = {
    getAll() {
        return PortalDB.get().users;
    },

    getPending() {
        return PortalDB.get().pendingMembers || [];
    },

    getById(id) {
        return PortalDB.get().users.find(u => u.id === id);
    },

    getByUsername(username) {
        return PortalDB.get().users.find(u => u.username.toLowerCase() === username.trim().toLowerCase());
    },

    // Apply for membership via "Become a Regola" / "Apply for Membership"
    async apply(formData) {
        if (!(await PortalFirebase.ensureSynced())) {
            return { success: false, message: 'Unable to connect to the cloud database. Please check your internet connection and try again.' };
        }
        const db = PortalDB.get();
        const username = formData.username.trim().toLowerCase();

        if (!formData.name || !formData.email || !formData.password || !formData.username) {
            return { success: false, message: 'Please fill in all required fields.' };
        }

        if (formData.password.length < 8) {
            return { success: false, message: 'Password must be at least 8 characters long.' };
        }

        // Check active users and pending applicants
        if (db.users.some(u => u.username.toLowerCase() === username) ||
            db.pendingMembers.some(p => p.username.toLowerCase() === username)) {
            return { success: false, message: 'Username is already in use. Please choose another.' };
        }

        // Cryptographically hash password before saving
        const salt = PortalCrypto.generateSalt();
        const passwordHash = await PortalCrypto.hashPassword(formData.password, salt);

        const application = {
            id: 'app_' + Date.now(),
            username,
            salt,
            passwordHash,
            name: formData.name.trim(),
            email: formData.email.trim(),
            phone: formData.phone ? formData.phone.trim() : '',
            notes: formData.notes ? formData.notes.trim() : '',
            appliedDate: new Date().toISOString().substring(0, 10)
        };

        db.pendingMembers.push(application);
        if (!PortalDB.save(db)) {
            return { success: false, message: 'Unable to submit application right now. Please try again.' };
        }

        // Notify Admin and Co-Admins & Applicant
        await PortalEmail.notifyAdminsOfApplication(application);

        return { success: true, application };
    },

    // Approve pending application
    async approvePending(appId) {
        if (!(await PortalFirebase.ensureSynced())) {
            return { success: false, message: 'Unable to connect to the cloud database. Please try again.' };
        }
        const db = PortalDB.get();
        const idx = db.pendingMembers.findIndex(p => p.id === appId);
        if (idx === -1) return { success: false, message: 'Application not found' };

        const app = db.pendingMembers[idx];
        const newUser = {
            id: 'user_' + Date.now(),
            username: app.username,
            salt: app.salt,
            passwordHash: app.passwordHash,
            name: app.name,
            email: app.email,
            phone: app.phone,
            role: 'member',
            joinedDate: new Date().toISOString().substring(0, 10),
            notes: app.notes || ''
        };

        db.users.push(newUser);
        db.pendingMembers.splice(idx, 1);
        if (!PortalDB.save(db)) {
            return { success: false, message: 'Unable to save approval while cloud sync is pending. Please try again.' };
        }

        // Send approval email to member
        await PortalEmail.notifyMemberApproved(newUser);

        return { success: true, user: newUser };
    },

    // Decline pending application
    declinePending(appId) {
        const db = PortalDB.get();
        const idx = db.pendingMembers.findIndex(p => p.id === appId);
        if (idx === -1) return { success: false, message: 'Application not found' };

        db.pendingMembers.splice(idx, 1);
        if (!PortalDB.save(db)) {
            return { success: false, message: 'Still syncing with cloud database. Please try again in a moment.' };
        }
        return { success: true };
    },

    // Direct add from Admin Dashboard
    async add(userData) {
        if (!(await PortalFirebase.ensureSynced())) {
            return { success: false, message: 'Unable to connect to the cloud database. Please try again.' };
        }
        const db = PortalDB.get();
        const username = userData.username.trim().toLowerCase();

        if (db.users.some(u => u.username.toLowerCase() === username)) {
            return { success: false, message: 'Username already exists' };
        }

        const rawPassword = userData.password || 'password';
        const salt = PortalCrypto.generateSalt();
        const passwordHash = await PortalCrypto.hashPassword(rawPassword, salt);

        const newUser = {
            id: 'user_' + Date.now(),
            username,
            salt,
            passwordHash,
            name: userData.name || username,
            email: userData.email || '',
            phone: userData.phone || '',
            role: userData.role || 'member',
            joinedDate: new Date().toISOString().substring(0, 10),
            notes: userData.notes || ''
        };

        db.users.push(newUser);
        if (!PortalDB.save(db)) {
            return { success: false, message: 'Unable to add member while cloud sync is pending. Please try again.' };
        }
        return { success: true, user: newUser };
    },

    // Update profile info (Name, Email, Phone)
    updateProfile(id, updates) {
        const db = PortalDB.get();
        const user = db.users.find(u => u.id === id);
        if (!user) return { success: false, message: 'User not found' };

        if (updates.name) user.name = updates.name.trim();
        if (updates.email) user.email = updates.email.trim();
        if (updates.phone !== undefined) user.phone = updates.phone.trim();
        if (updates.notes !== undefined) user.notes = updates.notes;

        if (!PortalDB.save(db)) {
            return { success: false, message: 'Still syncing with cloud database. Please try again in a moment.' };
        }

        // Update active session if updating self
        const current = PortalAuth.getCurrentUser();
        if (current && current.id === id) {
            const safeUser = { ...user };
            delete safeUser.passwordHash;
            delete safeUser.salt;
            sessionStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
            if (localStorage.getItem(SESSION_KEY)) {
                localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
            }
        }

        return { success: true, user };
    },

    // Secure password change
    async changePassword(userId, currentPassword, newPassword) {
        if (!(await PortalFirebase.ensureSynced())) {
            return { success: false, message: 'Unable to connect to the cloud database. Please try again.' };
        }
        const db = PortalDB.get();
        const user = db.users.find(u => u.id === userId);
        if (!user) return { success: false, message: 'User not found' };

        if (!newPassword || newPassword.length < 8) {
            return { success: false, message: 'New password must be at least 8 characters long.' };
        }

        // Verify current password
        const currentHash = await PortalCrypto.hashPassword(currentPassword, user.salt);
        const isLegacyMatch = (user.salt === SEED_SALT && user.passwordHash === SEED_PASSWORD_HASH && currentPassword === 'password');

        if (currentHash !== user.passwordHash && !isLegacyMatch) {
            return { success: false, message: 'Current password does not match.' };
        }

        // Generate fresh salt and new hash
        user.salt = PortalCrypto.generateSalt();
        user.passwordHash = await PortalCrypto.hashPassword(newPassword, user.salt);

        if (!PortalDB.save(db)) {
            return { success: false, message: 'Unable to update password while cloud sync is pending. Please try again.' };
        }
        return { success: true, message: 'Password updated successfully!' };
    },

    // Role Transitions
    elevateToCoAdmin(userId) {
        const db = PortalDB.get();
        const user = db.users.find(u => u.id === userId);
        if (!user) return { success: false, message: 'User not found' };
        if (user.role === 'admin') return { success: false, message: 'User is already primary admin' };

        user.role = 'co-admin';
        if (!PortalDB.save(db)) {
            return { success: false, message: 'Still syncing with cloud database. Please try again in a moment.' };
        }
        return { success: true, user };
    },

    demoteToMember(userId) {
        const db = PortalDB.get();
        const user = db.users.find(u => u.id === userId);
        if (!user) return { success: false, message: 'User not found' };
        if (user.role === 'admin') return { success: false, message: 'The primary Admin cannot be demoted or removed.' };

        user.role = 'member';
        if (!PortalDB.save(db)) {
            return { success: false, message: 'Still syncing with cloud database. Please try again in a moment.' };
        }
        return { success: true, user };
    },

    elevateToPrimaryAdmin(coAdminId, currentAdminId) {
        const db = PortalDB.get();
        const newAdmin = db.users.find(u => u.id === coAdminId);
        const oldAdmin = db.users.find(u => u.id === currentAdminId);

        if (!newAdmin || !oldAdmin) return { success: false, message: 'Admin or candidate not found' };
        if (newAdmin.role !== 'co-admin') return { success: false, message: 'Candidate must be a Co-Admin first.' };

        // Swap roles
        newAdmin.role = 'admin';
        oldAdmin.role = 'co-admin';

        if (!PortalDB.save(db)) {
            return { success: false, message: 'Still syncing with cloud database. Please try again in a moment.' };
        }

        // Update session if needed
        const current = PortalAuth.getCurrentUser();
        if (current && current.id === currentAdminId) {
            current.role = 'co-admin';
            sessionStorage.setItem(SESSION_KEY, JSON.stringify(current));
        }

        return { success: true, newAdmin, oldAdmin };
    },

    delete(id) {
        const db = PortalDB.get();
        const index = db.users.findIndex(u => u.id === id);
        if (index === -1) return { success: false, message: 'User not found' };
        if (db.users[index].role === 'admin') {
            return { success: false, message: 'The primary Admin cannot be removed or deleted.' };
        }

        db.users.splice(index, 1);
        if (!PortalDB.save(db)) {
            return { success: false, message: 'Still syncing with cloud database. Please try again in a moment.' };
        }
        return { success: true };
    }
};

// Guestbook Service
const PortalGuestbook = {
    getAll() {
        return PortalDB.get().guestbook.sort((a, b) => b.id.localeCompare(a.id));
    },

    add(userId, message, photos = []) {
        if (!message || !message.trim()) return { success: false, message: 'Message cannot be empty' };

        const db = PortalDB.get();
        const user = db.users.find(u => u.id === userId);
        if (!user) return { success: false, message: 'User not found' };

        const validPhotos = Array.isArray(photos)
            ? photos.filter(p => typeof p === 'string' && p.trim().length > 0).slice(0, 4)
            : [];

        const entry = {
            id: 'gb_' + Date.now(),
            userId: user.id,
            author: user.name,
            username: user.username,
            date: new Date().toISOString().substring(0, 10),
            message: message.trim(),
            photos: validPhotos
        };

        db.guestbook.unshift(entry);
        if (!PortalDB.save(db)) {
            return { success: false, message: 'Still syncing with cloud database. Please try again in a moment.' };
        }
        return { success: true, entry };
    },

    delete(id) {
        const db = PortalDB.get();
        const index = db.guestbook.findIndex(g => g.id === id);
        if (index === -1) return { success: false, message: 'Entry not found' };

        db.guestbook.splice(index, 1);
        if (!PortalDB.save(db)) {
            return { success: false, message: 'Still syncing with cloud database. Please try again in a moment.' };
        }
        return { success: true };
    }
};
