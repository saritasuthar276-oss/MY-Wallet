/* ==========================================================================
   MY WALLET — LocalStorage Persistence & Deterministic Demo Seed Data
   ========================================================================== */

(function (global) {
  'use strict';

  const STORAGE_KEY = 'my_wallet_data_v1';
  const ACCOUNTS_KEY = 'my_wallet_accounts_v1';
  const DEMO_KEY = 'my_wallet_demo_v1';
  const DEMO_EMAIL = 'aarav.mehta@mywallet.in';

  const CURRENCY_SYMBOLS = {
    INR: '₹',
    USD: '$',
    EUR: '€',
    GBP: '£',
    AED: 'د.إ',
  };

  function getTodayISO() {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  function shiftDateISO(baseDateStr, dayDelta) {
    const base = new Date(baseDateStr + 'T00:00:00');
    base.setDate(base.getDate() + dayDelta);
    const yyyy = base.getFullYear();
    const mm = String(base.getMonth() + 1).padStart(2, '0');
    const dd = String(base.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  function monthOffsetISO(baseDateStr, monthDelta, dayNum = 10) {
    const base = new Date(baseDateStr + 'T00:00:00');
    const d = new Date(base.getFullYear(), base.getMonth() + monthDelta, dayNum);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  function createSeedData() {
    const today = getTodayISO();
    const currentMonth = today.slice(0, 7);

    return {
      user: {
        name: 'Aarav Mehta',
        email: 'aarav.mehta@mywallet.in',
        currency: 'INR',
        currencySymbol: '₹',
        openingBalance: 45000,
        theme: 'dark',
        isAuthenticated: false,
      },
      incomes: [
        {
          id: 'inc-101',
          amount: 85000,
          source: 'TechNova Solutions Pvt Ltd',
          category: 'Salary',
          date: monthOffsetISO(today, 0, 1),
          paymentMethod: 'Bank Transfer',
          description: 'Monthly engineering salary credit',
          createdAt: Date.now() - 86400000 * 20,
        },
        {
          id: 'inc-102',
          amount: 24500,
          source: 'Fintech UI Audit — Vertex Labs',
          category: 'Freelancing',
          date: shiftDateISO(today, -4),
          paymentMethod: 'UPI',
          description: 'Design system consultation milestone',
          createdAt: Date.now() - 86400000 * 4,
        },
        {
          id: 'inc-103',
          amount: 12000,
          source: 'Dividend & Side Store',
          category: 'Business',
          date: today,
          paymentMethod: 'Bank Transfer',
          description: 'Digital template store payout',
          createdAt: Date.now() - 3600000 * 3,
        },
        {
          id: 'inc-104',
          amount: 82000,
          source: 'TechNova Solutions Pvt Ltd',
          category: 'Salary',
          date: monthOffsetISO(today, -1, 1),
          paymentMethod: 'Bank Transfer',
          description: 'October salary credit',
          createdAt: Date.now() - 86400000 * 45,
        },
        {
          id: 'inc-105',
          amount: 18000,
          source: 'Product Photography Retainer',
          category: 'Freelancing',
          date: monthOffsetISO(today, -1, 18),
          paymentMethod: 'UPI',
          description: 'E-commerce catalog shoot',
          createdAt: Date.now() - 86400000 * 38,
        },
        {
          id: 'inc-106',
          amount: 82000,
          source: 'TechNova Solutions Pvt Ltd',
          category: 'Salary',
          date: monthOffsetISO(today, -2, 1),
          paymentMethod: 'Bank Transfer',
          description: 'September salary credit',
          createdAt: Date.now() - 86400000 * 75,
        },
        {
          id: 'inc-107',
          amount: 79000,
          source: 'TechNova Solutions Pvt Ltd',
          category: 'Salary',
          date: monthOffsetISO(today, -3, 1),
          paymentMethod: 'Bank Transfer',
          description: 'August salary credit',
          createdAt: Date.now() - 86400000 * 105,
        },
        {
          id: 'inc-108',
          amount: 14000,
          source: 'Family Gift',
          category: 'Gift',
          date: monthOffsetISO(today, -4, 14),
          paymentMethod: 'Cash',
          description: 'Festival gift',
          createdAt: Date.now() - 86400000 * 130,
        },
        {
          id: 'inc-109',
          amount: 76000,
          source: 'TechNova Solutions Pvt Ltd',
          category: 'Salary',
          date: monthOffsetISO(today, -4, 1),
          paymentMethod: 'Bank Transfer',
          description: 'July salary credit',
          createdAt: Date.now() - 86400000 * 140,
        },
        {
          id: 'inc-110',
          amount: 76000,
          source: 'TechNova Solutions Pvt Ltd',
          category: 'Salary',
          date: monthOffsetISO(today, -5, 1),
          paymentMethod: 'Bank Transfer',
          description: 'June salary credit',
          createdAt: Date.now() - 86400000 * 170,
        },
      ],
      expenses: [
        {
          id: 'exp-201',
          amount: 1450,
          category: 'Food',
          date: today,
          paymentMethod: 'UPI',
          description: 'Artisan coffee & team working lunch',
          createdAt: Date.now() - 3600000 * 2,
        },
        {
          id: 'exp-202',
          amount: 6400,
          category: 'Bills',
          date: shiftDateISO(today, -2),
          paymentMethod: 'Credit Card',
          description: 'Fiber internet, electricity & mobile postpaid',
          createdAt: Date.now() - 86400000 * 2,
        },
        {
          id: 'exp-203',
          amount: 8900,
          category: 'Shopping',
          date: shiftDateISO(today, -5),
          paymentMethod: 'Debit Card',
          description: 'Winter leather jacket & accessories',
          createdAt: Date.now() - 86400000 * 5,
        },
        {
          id: 'exp-204',
          amount: 4200,
          category: 'Travel',
          date: shiftDateISO(today, -8),
          paymentMethod: 'UPI',
          description: 'Intercity express & cab transfers',
          createdAt: Date.now() - 86400000 * 8,
        },
        {
          id: 'exp-205',
          amount: 5500,
          category: 'Education',
          date: shiftDateISO(today, -11),
          paymentMethod: 'Credit Card',
          description: 'System architecture certification prep',
          createdAt: Date.now() - 86400000 * 11,
        },
        {
          id: 'exp-206',
          amount: 3200,
          category: 'Health',
          date: shiftDateISO(today, -14),
          paymentMethod: 'UPI',
          description: 'Annual dental & wellness checkup',
          createdAt: Date.now() - 86400000 * 14,
        },
        {
          id: 'exp-207',
          amount: 2150,
          category: 'Entertainment',
          date: shiftDateISO(today, -6),
          paymentMethod: 'Credit Card',
          description: 'IMAX screening & dinner',
          createdAt: Date.now() - 86400000 * 6,
        },
        {
          id: 'exp-208',
          amount: 38500,
          category: 'Bills',
          date: monthOffsetISO(today, -1, 5),
          paymentMethod: 'Bank Transfer',
          description: 'Apartment rent & utilities',
          createdAt: Date.now() - 86400000 * 35,
        },
        {
          id: 'exp-209',
          amount: 11200,
          category: 'Food',
          date: monthOffsetISO(today, -1, 15),
          paymentMethod: 'UPI',
          description: 'Groceries & dining',
          createdAt: Date.now() - 86400000 * 31,
        },
        {
          id: 'exp-210',
          amount: 44000,
          category: 'Travel',
          date: monthOffsetISO(today, -2, 12),
          paymentMethod: 'Credit Card',
          description: 'Bangalore conference flight & hotel',
          createdAt: Date.now() - 86400000 * 65,
        },
        {
          id: 'exp-211',
          amount: 36500,
          category: 'Bills',
          date: monthOffsetISO(today, -3, 6),
          paymentMethod: 'Bank Transfer',
          description: 'Rent, electricity & subscriptions',
          createdAt: Date.now() - 86400000 * 95,
        },
        {
          id: 'exp-212',
          amount: 29800,
          category: 'Shopping',
          date: monthOffsetISO(today, -4, 20),
          paymentMethod: 'Credit Card',
          description: 'Studio monitor & ergonomic desk setup',
          createdAt: Date.now() - 86400000 * 125,
        },
        {
          id: 'exp-213',
          amount: 34200,
          category: 'Bills',
          date: monthOffsetISO(today, -5, 7),
          paymentMethod: 'Bank Transfer',
          description: 'June rent & home essentials',
          createdAt: Date.now() - 86400000 * 160,
        },
      ],
      udhaarGiven: [
        {
          id: 'ug-301',
          personName: 'Rohan Sharma',
          phone: '+91 98201 44210',
          amount: 15000,
          date: shiftDateISO(today, -18),
          dueDate: shiftDateISO(today, 12),
          notes: 'Emergency laptop repair advance',
          createdAt: Date.now() - 86400000 * 18,
        },
        {
          id: 'ug-302',
          personName: 'Sneha Kulkarni',
          phone: '+91 98112 77304',
          amount: 8000,
          date: shiftDateISO(today, -25),
          dueDate: shiftDateISO(today, 5),
          notes: 'Conference ticket split',
          createdAt: Date.now() - 86400000 * 25,
        },
        {
          id: 'ug-303',
          personName: 'Vikram Nair',
          phone: '+91 97654 22190',
          amount: 5000,
          date: shiftDateISO(today, -32),
          dueDate: shiftDateISO(today, -2),
          notes: 'Shared apartment deposit adjustment',
          createdAt: Date.now() - 86400000 * 32,
        },
      ],
      udhaarTaken: [
        {
          id: 'ut-401',
          personName: 'Karan Malhotra',
          phone: '+91 98990 11234',
          amount: 10000,
          date: shiftDateISO(today, -14),
          dueDate: shiftDateISO(today, 16),
          notes: 'Short-term studio lens rental bridge',
          createdAt: Date.now() - 86400000 * 14,
        },
        {
          id: 'ut-402',
          personName: 'Ananya Verma',
          phone: '+91 98450 66211',
          amount: 4500,
          date: shiftDateISO(today, -9),
          dueDate: shiftDateISO(today, 21),
          notes: 'Shared team offsite booking',
          createdAt: Date.now() - 86400000 * 9,
        },
      ],
      repayments: [
        {
          id: 'rep-501',
          udhaarId: 'ug-301',
          direction: 'received',
          personName: 'Rohan Sharma',
          amount: 6000,
          date: shiftDateISO(today, -7),
          notes: 'First UPI installment received',
          createdAt: Date.now() - 86400000 * 7,
        },
        {
          id: 'rep-502',
          udhaarId: 'ug-303',
          direction: 'received',
          personName: 'Vikram Nair',
          amount: 5000,
          date: shiftDateISO(today, -3),
          notes: 'Full settlement via bank transfer',
          createdAt: Date.now() - 86400000 * 3,
        },
        {
          id: 'rep-503',
          udhaarId: 'ut-401',
          direction: 'made',
          personName: 'Karan Malhotra',
          amount: 4000,
          date: shiftDateISO(today, -5),
          notes: 'Partial repayment via UPI',
          createdAt: Date.now() - 86400000 * 5,
        },
      ],
      budgets: [
        { id: 'bud-601', category: 'Food', month: currentMonth, limitAmount: 6000 },
        { id: 'bud-602', category: 'Shopping', month: currentMonth, limitAmount: 10000 },
        { id: 'bud-603', category: 'Bills', month: currentMonth, limitAmount: 8000 },
        { id: 'bud-604', category: 'Travel', month: currentMonth, limitAmount: 7000 },
        { id: 'bud-605', category: 'Entertainment', month: currentMonth, limitAmount: 4000 },
      ],
      savingsGoals: [
        {
          id: 'sav-701',
          name: 'New Laptop',
          targetAmount: 165000,
          savedAmount: 112000,
          targetDate: monthOffsetISO(today, 3, 15),
          notes: 'M4 Pro workstation upgrade',
          createdAt: Date.now() - 86400000 * 60,
        },
        {
          id: 'sav-702',
          name: 'Emergency Fund',
          targetAmount: 300000,
          savedAmount: 185000,
          targetDate: monthOffsetISO(today, 8, 1),
          notes: '6-month liquid safety reserve',
          createdAt: Date.now() - 86400000 * 90,
        },
        {
          id: 'sav-703',
          name: 'Travel Fund',
          targetAmount: 95000,
          savedAmount: 42000,
          targetDate: monthOffsetISO(today, 5, 10),
          notes: 'Autumn architectural tour',
          createdAt: Date.now() - 86400000 * 40,
        },
        {
          id: 'sav-704',
          name: 'Education Fund',
          targetAmount: 120000,
          savedAmount: 78000,
          targetDate: monthOffsetISO(today, 6, 20),
          notes: 'Executive finance & product fellowship',
          createdAt: Date.now() - 86400000 * 50,
        },
      ],
      diaryNotes: [
        {
          id: 'dia-801',
          date: today,
          title: 'Reviewed November recurring subscriptions',
          description: 'Cancelled two unused cloud tools and moved ₹8,000 surplus from freelance milestone into the New Laptop reserve.',
          createdAt: Date.now() - 3600000 * 4,
        },
        {
          id: 'dia-802',
          date: shiftDateISO(today, -3),
          title: 'Vikram settled apartment deposit Udhaar',
          description: 'Received ₹5,000 full settlement via bank transfer. Updated Udhaar Manager and verified available balance.',
          createdAt: Date.now() - 86400000 * 3,
        },
        {
          id: 'dia-803',
          date: shiftDateISO(today, -7),
          title: 'Monthly dining & coffee cap check',
          description: 'Food spending stays comfortably under ₹6,000 monthly ceiling. Keeping weekend outings budgeted.',
          createdAt: Date.now() - 86400000 * 7,
        },
      ],
    };
  }

  function normalizeEmail(email) {
    return String(email || '').trim().toLowerCase();
  }

  function normalizeLedger(parsed) {
    const seed = createSeedData();
    const merged = {
      user: Object.assign({}, seed.user, (parsed && parsed.user) || {}),
      incomes: parsed && Array.isArray(parsed.incomes) ? parsed.incomes : seed.incomes,
      expenses: parsed && Array.isArray(parsed.expenses) ? parsed.expenses : seed.expenses,
      udhaarGiven: parsed && Array.isArray(parsed.udhaarGiven) ? parsed.udhaarGiven : seed.udhaarGiven,
      udhaarTaken: parsed && Array.isArray(parsed.udhaarTaken) ? parsed.udhaarTaken : seed.udhaarTaken,
      repayments: parsed && Array.isArray(parsed.repayments) ? parsed.repayments : seed.repayments,
      budgets: parsed && Array.isArray(parsed.budgets) ? parsed.budgets : seed.budgets,
      savingsGoals: parsed && Array.isArray(parsed.savingsGoals) ? parsed.savingsGoals : seed.savingsGoals,
      diaryNotes: parsed && Array.isArray(parsed.diaryNotes) ? parsed.diaryNotes : seed.diaryNotes,
    };
    if (!merged.user.currencySymbol) {
      merged.user.currencySymbol = CURRENCY_SYMBOLS[merged.user.currency] || '₹';
    }
    return merged;
  }

  function loadAccounts() {
    try {
      const raw = localStorage.getItem(ACCOUNTS_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch (err) {
      return {};
    }
  }

  function saveAccounts(accounts) {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
    return accounts;
  }

  function loadDemoData() {
    try {
      const raw = localStorage.getItem(DEMO_KEY);
      if (!raw) return createSeedData();
      return normalizeLedger(JSON.parse(raw));
    } catch (err) {
      return createSeedData();
    }
  }

  function loadData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seed = createSeedData();
        saveData(seed);
        return seed;
      }
      return normalizeLedger(JSON.parse(raw));
    } catch (err) {
      const seed = createSeedData();
      saveData(seed);
      return seed;
    }
  }

  function saveData(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));

    const accounts = loadAccounts();
    const oldKey = normalizeEmail(data && data.user && data.user.accountEmail);
    const currentEmailKey = normalizeEmail(data && data.user && data.user.email);

    if (oldKey && accounts[oldKey]) {
      const targetKey = currentEmailKey && currentEmailKey !== DEMO_EMAIL && !accounts[currentEmailKey]
        ? currentEmailKey
        : oldKey;
      if (targetKey !== oldKey) {
        accounts[targetKey] = accounts[oldKey];
        delete accounts[oldKey];
        data.user.accountEmail = targetKey;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      }
      accounts[targetKey].data = data;
      saveAccounts(accounts);
    } else if (currentEmailKey && accounts[currentEmailKey]) {
      accounts[currentEmailKey].data = data;
      saveAccounts(accounts);
    } else if (currentEmailKey === DEMO_EMAIL) {
      localStorage.setItem(DEMO_KEY, JSON.stringify(data));
    }

    return data;
  }

  function createEmptyLedger(userOverrides) {
    const currency = (userOverrides && userOverrides.currency) || 'INR';
    return {
      user: Object.assign(
        {
          name: 'Member',
          email: '',
          accountEmail: '',
          currency,
          currencySymbol: CURRENCY_SYMBOLS[currency] || '₹',
          openingBalance: 0,
          theme: 'dark',
          isAuthenticated: true,
        },
        userOverrides || {}
      ),
      incomes: [],
      expenses: [],
      udhaarGiven: [],
      udhaarTaken: [],
      repayments: [],
      budgets: [],
      savingsGoals: [],
      diaryNotes: [],
    };
  }

  function registerAccount(payload) {
    const name = String((payload && payload.name) || '').trim();
    const email = String((payload && payload.email) || '').trim();
    const emailKey = normalizeEmail(email);
    const password = String((payload && payload.password) || '');
    const currency = (payload && payload.currency) || 'INR';
    const openingBalance = Number((payload && payload.openingBalance) || 0);
    const accounts = loadAccounts();

    if (emailKey === DEMO_EMAIL) {
      return {
        ok: false,
        field: 'email',
        message: 'This email is reserved for the demo account. Use another email.',
      };
    }
    if (accounts[emailKey]) {
      return {
        ok: false,
        field: 'email',
        message: 'An account with this email already exists. Please sign in.',
      };
    }

    const currentTheme = (loadData().user && loadData().user.theme) || 'dark';
    const freshData = createEmptyLedger({
      name,
      email,
      accountEmail: emailKey,
      currency,
      currencySymbol: CURRENCY_SYMBOLS[currency] || '₹',
      openingBalance: Number.isFinite(openingBalance) && openingBalance >= 0 ? openingBalance : 0,
      theme: currentTheme,
      isAuthenticated: true,
    });

    accounts[emailKey] = {
      password,
      createdAt: Date.now(),
      data: freshData,
    };
    saveAccounts(accounts);
    saveData(freshData);

    return { ok: true, data: freshData };
  }

  function authenticateAccount(email, password) {
    const emailKey = normalizeEmail(email);
    const accounts = loadAccounts();

    if (accounts[emailKey]) {
      if (accounts[emailKey].password !== password) {
        return {
          ok: false,
          field: 'password',
          message: 'Incorrect password for this account.',
        };
      }
      const ledger = normalizeLedger(accounts[emailKey].data);
      ledger.user.accountEmail = emailKey;
      ledger.user.isAuthenticated = true;
      accounts[emailKey].data = ledger;
      saveAccounts(accounts);
      saveData(ledger);
      return { ok: true, data: ledger };
    }

    if (emailKey === DEMO_EMAIL) {
      const demo = loadDemoData();
      demo.user.isAuthenticated = true;
      saveData(demo);
      return { ok: true, data: demo, isDemo: true };
    }

    return {
      ok: false,
      field: 'email',
      message: 'No account found with this email. Switch to Sign Up to create one.',
    };
  }

  function activateDemoSession() {
    const demo = loadDemoData();
    demo.user.isAuthenticated = true;
    return saveData(demo);
  }

  function resetDemoData() {
    const seed = createSeedData();
    seed.user.isAuthenticated = true;
    localStorage.setItem(DEMO_KEY, JSON.stringify(seed));
    return saveData(seed);
  }

  function clearAllData() {
    const current = loadData();
    const empty = {
      user: Object.assign({}, current.user, { openingBalance: 0 }),
      incomes: [],
      expenses: [],
      udhaarGiven: [],
      udhaarTaken: [],
      repayments: [],
      budgets: [],
      savingsGoals: [],
      diaryNotes: [],
    };
    return saveData(empty);
  }

  function generateId(prefix) {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  }

  function getCurrencySymbol(data) {
    const user = (data && data.user) || loadData().user;
    return user.currencySymbol || CURRENCY_SYMBOLS[user.currency] || '₹';
  }

  global.WalletStorage = {
    STORAGE_KEY,
    ACCOUNTS_KEY,
    CURRENCY_SYMBOLS,
    getTodayISO,
    createSeedData,
    loadData,
    saveData,
    loadAccounts,
    registerAccount,
    authenticateAccount,
    activateDemoSession,
    resetDemoData,
    clearAllData,
    generateId,
    getCurrencySymbol,
  };
})(window);
