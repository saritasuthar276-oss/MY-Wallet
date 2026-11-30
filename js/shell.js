/* ==========================================================================
   MY WALLET — Instant Pre-Paint Application Shell & Navigation Chrome
   ========================================================================== */

(function (global) {
  'use strict';

  const NAV_GROUPS = [
    {
      label: 'Overview',
      items: [
        { href: 'dashboard.html', label: 'Dashboard', icon: 'layout-dashboard' },
        { href: 'daily-activity.html', label: 'Daily Activity', icon: 'calendar-clock' },
        { href: 'transactions.html', label: 'Transactions', icon: 'arrow-left-right' },
      ],
    },
    {
      label: 'Cash Flow',
      items: [
        { href: 'add-income.html', label: 'Income', icon: 'trending-up' },
        { href: 'add-expense.html', label: 'Expenses', icon: 'trending-down' },
      ],
    },
    {
      label: 'Udhaar Ledger',
      items: [
        { href: 'udhaar-given.html', label: 'Udhaar Given', icon: 'hand-coins' },
        { href: 'udhaar-taken.html', label: 'Udhaar Taken', icon: 'landmark' },
        { href: 'udhaar-manager.html', label: 'Udhaar Manager', icon: 'scale' },
      ],
    },
    {
      label: 'Preferences',
      items: [
        { href: 'settings.html', label: 'Settings', icon: 'settings' },
      ],
    },
  ];

  const SVG_PATHS = {
    'layout-dashboard':
      '<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
    'calendar-clock':
      '<path d="M21 7.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.5"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h5"/><path d="M17.5 17.5 16 16.3V14"/><circle cx="16" cy="16" r="6"/>',
    'arrow-left-right':
      '<path d="M8 3 4 7l4 4"/><path d="M4 7h16"/><path d="m16 21 4-4-4-4"/><path d="M20 17H4"/>',
    'trending-up':
      '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>',
    'trending-down':
      '<polyline points="22 17 13.5 8.5 8.5 13.5 2 7"/><polyline points="16 17 22 17 22 11"/>',
    'hand-coins':
      '<path d="M11 15h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 17"/><path d="m7 21 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9"/><path d="m2 16 6 6"/><circle cx="16" cy="9" r="2.9"/><circle cx="6" cy="5" r="3"/>',
    landmark:
      '<line x1="3" x2="21" y1="22" y2="22"/><line x1="6" x2="6" y1="18" y2="11"/><line x1="10" x2="10" y1="18" y2="11"/><line x1="14" x2="14" y1="18" y2="11"/><line x1="18" x2="18" y1="18" y2="11"/><polygon points="12 2 20 7 4 7"/>',
    scale:
      '<path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/>',
    settings:
      '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    menu: '<line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    'chevron-down': '<path d="m6 9 6 6 6-6"/>',
    'file-spreadsheet':
      '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M8 13h2"/><path d="M14 13h2"/><path d="M8 17h2"/><path d="M14 17h2"/>',
    'log-out':
      '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/>',
    'check-circle-2':
      '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
    'alert-circle':
      '<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>',
    'alert-triangle':
      '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  };

  function renderIcon(name, attrs = '') {
    const body = SVG_PATHS[name] || SVG_PATHS.bell;
    const attrPart = attrs ? ` ${attrs}` : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${attrPart}>${body}</svg>`;
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizePageName(pathname) {
    const raw = String(pathname || window.location.pathname || '').split('/').pop() || 'index.html';
    if (!raw || raw === '/') return 'index.html';
    return raw.includes('.') ? raw : `${raw}.html`;
  }

  function getCurrentPageName() {
    return normalizePageName(window.location.pathname);
  }

  function getInitials(name) {
    const parts = String(name || 'MW').trim().split(/\s+/);
    return parts.slice(0, 2).map((p) => (p[0] ? p[0].toUpperCase() : '')).join('') || 'MW';
  }

  function formatDisplayDate(dateStr) {
    if (!dateStr) return '—';
    const d = new Date(dateStr + 'T00:00:00');
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function formatNotificationTime(ts) {
    if (!ts) return 'Alert';
    const diffSec = Math.max(0, Math.floor((Date.now() - Number(ts)) / 1000));
    if (diffSec < 60) return 'Just now';
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
    if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
    return new Date(Number(ts)).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
  }

  function buildSystemAlerts(data) {
    const summary = global.WalletCalc.calculateFinancialSummary(data);
    const today = global.WalletStorage.getTodayISO();
    const soonDate = new Date(today + 'T00:00:00');
    soonDate.setDate(soonDate.getDate() + 3);
    const soonISO = `${soonDate.getFullYear()}-${String(soonDate.getMonth() + 1).padStart(2, '0')}-${String(soonDate.getDate()).padStart(2, '0')}`;
    const symbol = (data && data.user && data.user.currencySymbol) || '₹';
    const alerts = [];

    if (summary.availableBalance < 0) {
      alerts.push({
        key: `neg-${summary.availableBalance}`,
        title: 'Low balance alert',
        meta: `Available balance is ${global.WalletCalc.formatCurrency(summary.availableBalance, symbol)}`,
        type: 'error',
        href: 'transactions.html',
        read: false,
        isSystemAlert: true,
      });
    }

    (data.udhaarGiven || []).forEach((u) => {
      const stats = global.WalletCalc.calculateUdhaarRecordStats(u, data.repayments);
      if (stats.remaining > 0 && u.dueDate && u.dueDate <= today) {
        alerts.push({
          key: `ug-due-${u.id}-${stats.remaining}`,
          title: `Receivable due from ${u.personName}`,
          meta: `${global.WalletCalc.formatCurrency(stats.remaining, symbol)} pending`,
          type: 'warning',
          href: 'udhaar-manager.html',
          read: false,
          isSystemAlert: true,
        });
      } else if (stats.remaining > 0 && u.dueDate && u.dueDate <= soonISO) {
        alerts.push({
          key: `ug-soon-${u.id}-${stats.remaining}`,
          title: `Upcoming receivable: ${u.personName}`,
          meta: `${global.WalletCalc.formatCurrency(stats.remaining, symbol)} due ${formatDisplayDate(u.dueDate)}`,
          type: 'info',
          href: 'udhaar-manager.html',
          read: false,
          isSystemAlert: true,
        });
      }
    });

    (data.udhaarTaken || []).forEach((u) => {
      const stats = global.WalletCalc.calculateUdhaarRecordStats(u, data.repayments);
      if (stats.remaining > 0) {
        alerts.push({
          key: `ut-${u.id}-${stats.remaining}`,
          title: `Payable to ${u.personName}`,
          meta: `${global.WalletCalc.formatCurrency(stats.remaining, symbol)} remaining`,
          type: 'warning',
          href: 'udhaar-manager.html',
          read: false,
          isSystemAlert: true,
        });
      }
    });

    return alerts;
  }

  function buildNotifications(data) {
    const summary = global.WalletCalc.calculateFinancialSummary(data);
    const symbol = (data && data.user && data.user.currencySymbol) || '₹';
    const alerts = buildSystemAlerts(data);
    const messages = Array.isArray(data && data.notifications) ? data.notifications : [];
    const combined = [...alerts, ...messages];

    if (combined.length === 0) {
      combined.push({
        title: 'All accounts balanced',
        meta: `Available balance ${global.WalletCalc.formatCurrency(summary.availableBalance, symbol)}`,
        type: 'info',
        read: true,
        isSystemFallback: true,
      });
    }
    return combined;
  }

  function getUnreadNotificationCount(notifications) {
    return (notifications || []).filter((n) => !n.isSystemFallback && !n.read).length;
  }

  function renderNotificationListHtml(notifications) {
    const iconMap = {
      success: 'check-circle-2',
      error: 'alert-circle',
      warning: 'alert-triangle',
      info: 'bell',
    };
    return (notifications || [])
      .map((n) => {
        const type = n.type || 'info';
        const unreadCls = !n.isSystemFallback && !n.read ? 'is-unread' : '';
        const timeText = n.createdAt ? formatNotificationTime(n.createdAt) : n.isSystemAlert ? 'Alert' : '';
        const inner = `
          <span class="notification-item-icon">${renderIcon(iconMap[type] || 'bell')}</span>
          <div class="notification-item-body">
            <div class="notification-item-title">${escapeHtml(n.title)}</div>
            ${n.meta ? `<div class="notification-item-meta">${escapeHtml(n.meta)}</div>` : ''}
          </div>
          ${timeText ? `<span class="notification-item-time">${escapeHtml(timeText)}</span>` : ''}
        `;
        if (n.href) {
          return `<a href="${escapeHtml(n.href)}" class="notification-item notification-item--${type} ${unreadCls}">${inner}</a>`;
        }
        return `<div class="notification-item notification-item--${type} ${unreadCls}">${inner}</div>`;
      })
      .join('');
  }

  function ensureAuthenticated() {
    if (!document.getElementById('app-shell')) return true;
    if (global.WalletStorage && global.WalletStorage.isAuthenticated()) return true;
    window.location.replace('login.html?mode=signup');
    return false;
  }

  function renderSidebar() {
    const shell = document.getElementById('app-shell');
    if (!shell || document.getElementById('app-sidebar') || !ensureAuthenticated()) return;

    const currentPage = getCurrentPageName();
    const data = global.WalletStorage.loadData();
    const summary = global.WalletCalc.calculateFinancialSummary(data);
    const symbol = data.user.currencySymbol || '₹';

    const navHtml = NAV_GROUPS.map((group) => {
      const itemsHtml = group.items
        .map((item) => {
          const isActive = currentPage === item.href ? 'is-active' : '';
          return `
            <li>
              <a href="${item.href}" class="nav-link ${isActive}">
                ${renderIcon(item.icon)}
                <span>${item.label}</span>
              </a>
            </li>
          `;
        })
        .join('');
      return `
        <div class="nav-group">
          <div class="nav-section-label">${group.label}</div>
          <ul class="nav-list">${itemsHtml}</ul>
        </div>
      `;
    }).join('');

    const sidebarHtml = `
      <aside class="sidebar" id="app-sidebar" aria-label="Primary Navigation">
        <div class="sidebar-brand">
          <a href="dashboard.html" class="brand-lockup">
            <span class="brand-mark"><img src="assets/images/brand-logo.png" alt="MY WALLET logo" width="38" height="38" decoding="sync" /></span>
            <span class="brand-wordmark">MY WALLET</span>
          </a>
          <button type="button" class="sidebar-close-btn" id="sidebar-close-btn" aria-label="Close navigation menu">
            ${renderIcon('x')}
          </button>
        </div>
        <nav class="sidebar-nav">
          ${navHtml}
        </nav>
        <div class="sidebar-footer">
          <div class="sidebar-balance-mini">
            <div class="sidebar-balance-label">Available Balance</div>
            <div class="sidebar-balance-value" data-live-balance>${global.WalletCalc.formatCurrency(summary.availableBalance, symbol)}</div>
          </div>
        </div>
      </aside>
      <div class="sidebar-backdrop" id="sidebar-backdrop"></div>
    `;

    shell.insertAdjacentHTML('afterbegin', sidebarHtml);
  }

  function renderTopbar() {
    const shell = document.getElementById('app-shell');
    if (!shell || !ensureAuthenticated()) return;
    const mainWrapper = shell.querySelector('.main-wrapper');
    if (!mainWrapper || mainWrapper.querySelector('.topbar')) return;

    const data = global.WalletStorage.loadData();
    const notifications = buildNotifications(data);
    const unreadCount = getUnreadNotificationCount(notifications);
    const activeCount = notifications.filter((n) => !n.isSystemFallback).length;
    const notifHtml = renderNotificationListHtml(notifications);
    const activeTheme = data.user.theme === 'light' ? 'light' : 'dark';
    const themeIcon = activeTheme === 'dark' ? 'sun' : 'moon';
    const themeLabel = activeTheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
    const todayFormatted = new Date().toLocaleDateString('en-IN', {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    const topbarHtml = `
      <header class="topbar">
        <div class="topbar-left">
          <button type="button" class="icon-btn" id="sidebar-toggle-btn" aria-label="Toggle sidebar navigation">
            ${renderIcon('menu')}
          </button>
          <form class="topbar-search" id="global-search-form" role="search">
            ${renderIcon('search', 'class="topbar-search-icon"')}
            <input type="search" id="global-search-input" placeholder="Search transactions, people, notes..." aria-label="Search transactions" />
          </form>
        </div>
        <div class="topbar-right">
          <span class="topbar-date">${todayFormatted}</span>
          <button type="button" class="icon-btn" data-theme-toggle data-theme-icon="${themeIcon}" aria-label="${themeLabel}">
            ${renderIcon(themeIcon)}
          </button>
          <div class="dropdown-anchor">
            <button type="button" class="icon-btn notification-btn" id="notif-trigger" aria-label="View notifications" aria-expanded="false">
              ${renderIcon('bell')}
              <span class="notification-count ${unreadCount === 0 ? 'is-empty' : ''}">${unreadCount > 9 ? '9+' : unreadCount}</span>
            </button>
            <div class="dropdown-panel" id="notif-panel" role="region" aria-label="Notifications">
              <div class="dropdown-header">
                <div>
                  <div class="dropdown-header-title">Notifications</div>
                  <div class="text-muted" id="notif-count-label" style="font-size:0.75rem">${activeCount > 0 ? `${activeCount} messages` : 'Up to date'}</div>
                </div>
                <button type="button" class="dropdown-clear-btn" id="notif-clear-btn">Clear</button>
              </div>
              <div class="dropdown-list">${notifHtml}</div>
            </div>
          </div>
          <div class="dropdown-anchor">
            <button type="button" class="profile-trigger" id="profile-trigger" aria-label="User profile menu" aria-expanded="false">
              <span class="profile-avatar" data-user-initials>${getInitials(data.user.name)}</span>
              <span class="profile-name" data-user-name>${escapeHtml(data.user.name)}</span>
              ${renderIcon('chevron-down', 'style="width:14px;height:14px;color:var(--text-muted)"')}
            </button>
            <div class="dropdown-panel" id="profile-panel" role="menu">
              <div class="dropdown-header">
                <div>
                  <div class="dropdown-header-title" data-user-name>${escapeHtml(data.user.name)}</div>
                  <div class="text-muted" style="font-size:0.75rem" data-user-email>${escapeHtml(data.user.email)}</div>
                </div>
              </div>
              <a href="settings.html" class="dropdown-item" role="menuitem">
                ${renderIcon('settings', 'style="width:16px;height:16px"')}
                <span>Account Settings</span>
              </a>
              <a href="transactions.html" class="dropdown-item" role="menuitem">
                ${renderIcon('file-spreadsheet', 'style="width:16px;height:16px"')}
                <span>All Transactions</span>
              </a>
              <button type="button" class="dropdown-item dropdown-item-danger" id="logout-btn" role="menuitem">
                ${renderIcon('log-out', 'style="width:16px;height:16px"')}
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      </header>
    `;

    mainWrapper.insertAdjacentHTML('afterbegin', topbarHtml);
  }

  function renderFooter() {
    const shell = document.getElementById('app-shell');
    if (!shell) return;
    const mainWrapper = shell.querySelector('.main-wrapper');
    if (!mainWrapper || mainWrapper.querySelector('.app-footer')) return;

    mainWrapper.insertAdjacentHTML(
      'beforeend',
      `
      <footer class="app-footer">
        <span>MY WALLET · Your Money. Your Control.</span>
        <span>Local Browser Ledger · Data saved in this browser</span>
      </footer>
      `
    );
  }

  function setActiveNav(pageName) {
    const normalized = normalizePageName(pageName);
    const links = document.querySelectorAll('#app-sidebar .nav-link');
    links.forEach((link) => {
      const href = normalizePageName(link.getAttribute('href'));
      link.classList.toggle('is-active', href === normalized);
    });
  }

  global.WalletShell = {
    NAV_GROUPS,
    renderIcon,
    escapeHtml,
    normalizePageName,
    getCurrentPageName,
    getInitials,
    formatDisplayDate,
    formatNotificationTime,
    buildSystemAlerts,
    buildNotifications,
    getUnreadNotificationCount,
    renderNotificationListHtml,
    renderSidebar,
    renderTopbar,
    renderFooter,
    setActiveNav,
  };
})(window);
