/* ==========================================================================
   MY WALLET — Global App Shell, Navigation, Theme, Toasts, Modals & Helpers
   ========================================================================== */

(function (global, $) {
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

  const APP_PAGES = new Set([
    'dashboard.html',
    'daily-activity.html',
    'transactions.html',
    'add-income.html',
    'add-expense.html',
    'udhaar-given.html',
    'udhaar-taken.html',
    'udhaar-manager.html',
    'settings.html',
  ]);

  function getCurrentPageName() {
    if (global.WalletShell && typeof global.WalletShell.getCurrentPageName === 'function') {
      return global.WalletShell.getCurrentPageName();
    }
    const path = window.location.pathname.split('/').pop() || 'index.html';
    if (!path || path === '/') return 'index.html';
    return path.includes('.') ? path : `${path}.html`;
  }

  function applyTheme(theme) {
    const active = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', active);
    const iconName = active === 'dark' ? 'sun' : 'moon';
    const label = active === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
    const themeBtns = document.querySelectorAll('[data-theme-toggle]');
    let needsIcons = false;
    themeBtns.forEach((btn) => {
      btn.setAttribute('aria-label', label);
      const currentIcon =
        typeof btn.getAttribute === 'function' ? btn.getAttribute('data-theme-icon') : '';
      const hasSvg = typeof btn.querySelector === 'function' && Boolean(btn.querySelector('svg'));
      if (currentIcon !== iconName || !hasSvg) {
        btn.setAttribute('data-theme-icon', iconName);
        if (global.WalletShell && typeof global.WalletShell.renderIcon === 'function') {
          btn.innerHTML = global.WalletShell.renderIcon(iconName);
        } else {
          btn.innerHTML = `<i data-lucide="${iconName}"></i>`;
          needsIcons = true;
        }
      }
    });
    if (needsIcons) {
      refreshIcons();
    }
  }

  function refreshIcons() {
    if (global.lucide && typeof global.lucide.createIcons === 'function') {
      global.lucide.createIcons();
    }
  }

  function getInitials(name) {
    const parts = String(name || 'MW').trim().split(/\s+/);
    return parts.slice(0, 2).map((p) => p[0] ? p[0].toUpperCase() : '').join('') || 'MW';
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
          <span class="notification-item-icon"><i data-lucide="${iconMap[type] || 'bell'}"></i></span>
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

  function refreshNotificationUI(data) {
    const $panel = $('#notif-panel');
    if (!$panel.length) return;
    const current = data || global.WalletStorage.loadData();
    const useShell = global.WalletShell && typeof global.WalletShell.buildNotifications === 'function';
    const notifications = useShell ? global.WalletShell.buildNotifications(current) : buildNotifications(current);
    const unreadCount = useShell
      ? global.WalletShell.getUnreadNotificationCount(notifications)
      : getUnreadNotificationCount(notifications);
    const activeCount = notifications.filter((n) => !n.isSystemFallback).length;
    const listHtml = useShell
      ? global.WalletShell.renderNotificationListHtml(notifications)
      : renderNotificationListHtml(notifications);

    $panel.find('.dropdown-list').html(listHtml);
    const $badge = $('#notif-trigger .notification-count');
    $badge.text(unreadCount > 9 ? '9+' : String(unreadCount));
    $badge.toggleClass('is-empty', unreadCount === 0);
    $('#notif-count-label').text(activeCount > 0 ? `${activeCount} messages` : 'Up to date');
    if (!useShell) refreshIcons();
  }

  function surfacePendingAlertToasts(data) {
    if (!document.getElementById('app-shell')) return;
    const alerts = buildSystemAlerts(data);
    if (!alerts.length) return;

    const userKey = String((data.user && (data.user.accountEmail || data.user.email)) || 'guest').toLowerCase();
    const storageKey = `my_wallet_shown_alerts_${userKey}`;
    let shown = [];
    try {
      shown = JSON.parse(sessionStorage.getItem(storageKey) || '[]');
      if (!Array.isArray(shown)) shown = [];
    } catch (e) {
      shown = [];
    }

    const unseen = alerts.filter((a) => !shown.includes(a.key));
    if (!unseen.length) return;

    const toShow = unseen.slice(0, 3);
    toShow.forEach((alert, idx) => {
      shown.push(alert.key);
      setTimeout(() => {
        showToast(alert.title, alert.meta, alert.type || 'warning', { skipLog: true });
      }, 250 + idx * 280);
    });
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(shown.slice(-40)));
    } catch (e) {}
  }

  function isUserAuthenticated() {
    if (global.WalletStorage && typeof global.WalletStorage.isAuthenticated === 'function') {
      return global.WalletStorage.isAuthenticated();
    }
    const data = global.WalletStorage.loadData();
    return Boolean(data && data.user && data.user.isAuthenticated === true);
  }

  function requireAuthForShell() {
    if (!document.getElementById('app-shell')) return true;
    if (isUserAuthenticated()) return true;
    window.location.replace('login.html?mode=signup');
    return false;
  }

  let shellRenderedBound = false;

  function renderAppShell() {
    const shell = document.getElementById('app-shell');
    if (!shell || !requireAuthForShell()) return;

    const data = global.WalletStorage.loadData();
    const summary = global.WalletCalc.calculateFinancialSummary(data);
    const symbol = data.user.currencySymbol || '₹';

    if (global.WalletShell && typeof global.WalletShell.renderSidebar === 'function') {
      global.WalletShell.renderSidebar();
      global.WalletShell.renderTopbar();
      global.WalletShell.renderFooter();
      if (!shellRenderedBound) {
        shellRenderedBound = true;
        bindShellInteractions();
      }
      $('[data-live-balance]')
        .data('countValue', summary.availableBalance)
        .data('countSymbol', symbol);
      return;
    }

    const currentPage = getCurrentPageName();
    const notifications = buildNotifications(data);
    const unreadCount = getUnreadNotificationCount(notifications);
    const activeCount = notifications.filter((n) => !n.isSystemFallback).length;
    const todayFormatted = new Date().toLocaleDateString('en-IN', {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    const navHtml = NAV_GROUPS.map((group) => {
      const itemsHtml = group.items
        .map((item) => {
          const isActive = currentPage === item.href ? 'is-active' : '';
          return `
            <li>
              <a href="${item.href}" class="nav-link ${isActive}">
                <i data-lucide="${item.icon}"></i>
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
            <i data-lucide="x"></i>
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

    const notifHtml = renderNotificationListHtml(notifications);
    const activeTheme = data.user.theme === 'light' ? 'light' : 'dark';
    const themeIcon = activeTheme === 'dark' ? 'sun' : 'moon';
    const themeLabel = activeTheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';

    const topbarHtml = `
      <header class="topbar">
        <div class="topbar-left">
          <button type="button" class="icon-btn" id="sidebar-toggle-btn" aria-label="Toggle sidebar navigation">
            <i data-lucide="menu"></i>
          </button>
          <form class="topbar-search" id="global-search-form" role="search">
            <i data-lucide="search" class="topbar-search-icon"></i>
            <input type="search" id="global-search-input" placeholder="Search transactions, people, notes..." aria-label="Search transactions" />
          </form>
        </div>
        <div class="topbar-right">
          <span class="topbar-date">${todayFormatted}</span>
          <button type="button" class="icon-btn" data-theme-toggle data-theme-icon="${themeIcon}" aria-label="${themeLabel}">
            <i data-lucide="${themeIcon}"></i>
          </button>
          <div class="dropdown-anchor">
            <button type="button" class="icon-btn notification-btn" id="notif-trigger" aria-label="View notifications" aria-expanded="false">
              <i data-lucide="bell"></i>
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
              <i data-lucide="chevron-down" style="width:14px;height:14px;color:var(--text-muted)"></i>
            </button>
            <div class="dropdown-panel" id="profile-panel" role="menu">
              <div class="dropdown-header">
                <div>
                  <div class="dropdown-header-title" data-user-name>${escapeHtml(data.user.name)}</div>
                  <div class="text-muted" style="font-size:0.75rem" data-user-email>${escapeHtml(data.user.email)}</div>
                </div>
              </div>
              <a href="settings.html" class="dropdown-item" role="menuitem">
                <i data-lucide="settings" style="width:16px;height:16px"></i>
                <span>Account Settings</span>
              </a>
              <a href="transactions.html" class="dropdown-item" role="menuitem">
                <i data-lucide="file-spreadsheet" style="width:16px;height:16px"></i>
                <span>All Transactions</span>
              </a>
              <button type="button" class="dropdown-item dropdown-item-danger" id="logout-btn" role="menuitem">
                <i data-lucide="log-out" style="width:16px;height:16px"></i>
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      </header>
    `;

    const existingMain = shell.querySelector('.main-wrapper');
    if (existingMain) {
      shell.insertAdjacentHTML('afterbegin', sidebarHtml);
      existingMain.insertAdjacentHTML('afterbegin', topbarHtml);
      existingMain.insertAdjacentHTML(
        'beforeend',
        `
        <footer class="app-footer">
          <span>MY WALLET · Your Money. Your Control.</span>
          <span>Local Browser Ledger · Data saved in this browser</span>
        </footer>
        `
      );
    }

    bindShellInteractions();
    refreshIcons();
    $('[data-live-balance]')
      .data('countValue', summary.availableBalance)
      .data('countSymbol', symbol);
  }

  function bindShellInteractions() {
    const $body = $('body');

    $('#sidebar-toggle-btn').on('click', function () {
      if (window.innerWidth <= 1024) {
        $body.toggleClass('sidebar-mobile-open');
        $('#sidebar-backdrop').toggleClass('is-open');
      } else {
        $body.toggleClass('sidebar-collapsed');
      }
    });

    $('#sidebar-close-btn, #sidebar-backdrop').on('click', function () {
      $body.removeClass('sidebar-mobile-open');
      $('#sidebar-backdrop').removeClass('is-open');
    });

    $('#notif-trigger').on('click', function (e) {
      e.stopPropagation();
      const $panel = $('#notif-panel');
      const willOpen = !$panel.hasClass('is-open');
      $('.dropdown-panel').removeClass('is-open');
      $('#profile-trigger').attr('aria-expanded', 'false');
      $panel.toggleClass('is-open', willOpen);
      $(this).attr('aria-expanded', String(willOpen));

      if (willOpen) {
        const data = global.WalletStorage.loadData();
        let changed = false;
        (data.notifications || []).forEach((n) => {
          if (!n.read) {
            n.read = true;
            changed = true;
          }
        });
        if (changed) {
          global.WalletStorage.saveData(data);
        }
        refreshNotificationUI(data);
      }
    });

    $('#notif-clear-btn').on('click', function (e) {
      e.stopPropagation();
      const data = global.WalletStorage.loadData();
      data.notifications = [];
      global.WalletStorage.saveData(data);
      refreshNotificationUI(data);
    });

    $('#profile-trigger').on('click', function (e) {
      e.stopPropagation();
      const $panel = $('#profile-panel');
      const willOpen = !$panel.hasClass('is-open');
      $('.dropdown-panel').removeClass('is-open');
      $('#notif-trigger').attr('aria-expanded', 'false');
      $panel.toggleClass('is-open', willOpen);
      $(this).attr('aria-expanded', String(willOpen));
    });

    $('#profile-panel').on('click', 'a.dropdown-item', function (e) {
      const href = $(this).attr('href');
      $('.dropdown-panel').removeClass('is-open');
      $('#notif-trigger, #profile-trigger').attr('aria-expanded', 'false');
      if (!href) return;
      const targetUrl = new URL(href, window.location.href);
      const targetPage = normalizePjaxPage(targetUrl.pathname);
      if (canUsePjax() && APP_PAGES.has(targetPage)) {
        e.preventDefault();
        if (targetUrl.pathname === window.location.pathname && targetUrl.search === window.location.search) {
          window.scrollTo({ top: 0, behavior: 'smooth' });
          showToast('Already on this page', `Viewing ${$(this).text().trim()}.`, 'info', { skipLog: true });
          return;
        }
        navigateToAppPage(targetUrl.href);
        return;
      }
      const current = getCurrentPageName();
      if (current === href || current === href.replace('.html', '')) {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        showToast('Already on this page', `Viewing ${$(this).text().trim()}.`, 'info', { skipLog: true });
      }
    });

    $(document).on('click', function (e) {
      if (!$(e.target).closest('.dropdown-anchor').length) {
        $('.dropdown-panel').removeClass('is-open');
        $('#notif-trigger, #profile-trigger').attr('aria-expanded', 'false');
      }
    });

    $('#global-search-form').on('submit', function (e) {
      e.preventDefault();
      const q = ($('#global-search-input').val() || '').trim();
      if (q) {
        const dest = `transactions.html?q=${encodeURIComponent(q)}`;
        if (canUsePjax()) {
          navigateToAppPage(dest);
        } else {
          window.location.href = dest;
        }
      }
    });

    $('#logout-btn').on('click', function () {
      const data = global.WalletStorage.loadData();
      data.user.isAuthenticated = false;
      global.WalletStorage.saveData(data);
      window.location.href = 'login.html';
    });

    if (canUsePjax() && !pjaxBound) {
      pjaxBound = true;
      $(document).on('click', '#app-shell a[href]', function (e) {
        if (e.defaultPrevented) return;
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || (e.button && e.button !== 0)) return;
        const $link = $(this);
        if ($link.attr('target') === '_blank' || $link.is('[download]')) return;
        if ($link.closest('#profile-panel').length) return;

        const rawHref = $link.attr('href');
        if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:')) return;

        const targetUrl = new URL(rawHref, window.location.href);
        if (targetUrl.origin !== window.location.origin) return;
        const targetPage = normalizePjaxPage(targetUrl.pathname);
        if (!APP_PAGES.has(targetPage)) return;

        e.preventDefault();
        $body.removeClass('sidebar-mobile-open');
        $('#sidebar-backdrop').removeClass('is-open');
        $('.dropdown-panel').removeClass('is-open');
        $('#notif-trigger, #profile-trigger').attr('aria-expanded', 'false');
        navigateToAppPage(targetUrl.href);
      });

      $(window).on('popstate', function () {
        if (!document.getElementById('app-shell')) return;
        const targetPage = normalizePjaxPage(window.location.pathname);
        if (APP_PAGES.has(targetPage)) {
          navigateToAppPage(window.location.href, { push: false, force: true });
        }
      });
    }
  }

  function animateValue(selectorOrEl, targetValue, options = {}) {
    const $els = $(selectorOrEl);
    if (!$els.length) return;

    const duration = Number(options.duration) > 0 ? Number(options.duration) : 550;
    const symbol = options.symbol || '₹';
    const formatter =
      typeof options.formatter === 'function'
        ? options.formatter
        : (val) => global.WalletCalc.formatCurrency(val, symbol);
    const toVal = Number.isFinite(Number(targetValue)) ? Number(targetValue) : 0;
    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    $els.each(function () {
      const $el = $(this);
      const prevRaf = $el.data('countRaf');
      if (prevRaf) {
        cancelAnimationFrame(prevRaf);
        $el.removeData('countRaf');
      }

      const hasPrev = $el.data('countValue') !== undefined;
      const fromVal = hasPrev
        ? Number($el.data('countValue'))
        : options.startFrom !== undefined
        ? Number(options.startFrom)
        : 0;
      const lastSymbol = $el.data('countSymbol');

      if (prefersReducedMotion || (hasPrev && fromVal === toVal && lastSymbol === symbol) || (!hasPrev && toVal === 0)) {
        $el.text(formatter(toVal));
        $el.data('countValue', toVal);
        $el.data('countSymbol', symbol);
        $el.removeClass('is-counting');
        return;
      }

      const startTime = performance.now();
      const useIntegers = Number.isInteger(fromVal) && Number.isInteger(toVal);
      if (hasPrev && fromVal !== toVal) {
        $el.addClass('is-counting');
      }

      function step(now) {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        const raw = fromVal + (toVal - fromVal) * eased;
        const current = useIntegers ? Math.round(raw) : Math.round(raw * 100) / 100;

        $el.text(formatter(progress >= 1 ? toVal : current));

        if (progress < 1) {
          const rafId = requestAnimationFrame(step);
          $el.data('countRaf', rafId);
        } else {
          $el.data('countValue', toVal);
          $el.data('countSymbol', symbol);
          $el.removeData('countRaf');
          $el.removeClass('is-counting');
        }
      }

      const rafId = requestAnimationFrame(step);
      $el.data('countRaf', rafId);
    });
  }

  function animateCurrency(selectorOrEl, targetValue, symbol = '₹', duration = 550) {
    animateValue(selectorOrEl, targetValue, { symbol, duration });
  }

  function updateSidebarBalance() {
    const data = global.WalletStorage.loadData();
    const summary = global.WalletCalc.calculateFinancialSummary(data);
    const symbol = data.user.currencySymbol || '₹';
    animateCurrency('[data-live-balance]', summary.availableBalance, symbol, 550);
    $('[data-user-name]').text(data.user.name);
    $('[data-user-email]').text(data.user.email);
    $('[data-user-initials]').text(getInitials(data.user.name));
    refreshNotificationUI(data);
  }

  function ensureToastContainer() {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      container.setAttribute('aria-live', 'polite');
      document.body.appendChild(container);
    }
    return container;
  }

  function addNotificationMessage(title, message, type = 'info', href = '') {
    if (!document.getElementById('app-shell')) return;
    const data = global.WalletStorage.loadData();
    const list = Array.isArray(data.notifications) ? data.notifications : [];
    list.unshift({
      id: global.WalletStorage.generateId('msg'),
      title: String(title || 'Notification'),
      meta: String(message || ''),
      type,
      href,
      read: false,
      createdAt: Date.now(),
    });
    data.notifications = list.slice(0, 20);
    global.WalletStorage.saveData(data);
    refreshNotificationUI(data);
  }

  function showToast(title, message = '', type = 'success', options = {}) {
    const container = ensureToastContainer();
    const iconMap = {
      success: 'check-circle-2',
      error: 'alert-circle',
      warning: 'alert-triangle',
      info: 'info',
    };
    const toast = document.createElement('div');
    toast.className = `toast toast--${type}`;
    toast.innerHTML = `
      <i data-lucide="${iconMap[type] || 'info'}" class="toast-icon"></i>
      <div class="toast-body">
        <div class="toast-title">${escapeHtml(title)}</div>
        ${message ? `<div class="toast-message">${escapeHtml(message)}</div>` : ''}
      </div>
      <button type="button" class="toast-close" aria-label="Dismiss notification">
        <i data-lucide="x"></i>
      </button>
    `;
    container.appendChild(toast);
    refreshIcons();
    requestAnimationFrame(() => toast.classList.add('is-visible'));

    const dismiss = () => {
      toast.classList.remove('is-visible');
      setTimeout(() => toast.remove(), 260);
    };

    const timer = setTimeout(dismiss, 4200);
    const closeBtn = toast.querySelector('.toast-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        clearTimeout(timer);
        dismiss();
      });
    }

    if (!options || !options.skipLog) {
      addNotificationMessage(title, message, type, (options && options.href) || '');
    }
  }

  function showConfirmModal({ title, message, confirmLabel = 'Confirm', danger = false, onConfirm }) {
    let backdrop = document.getElementById('global-confirm-modal');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'global-confirm-modal';
      backdrop.className = 'modal-backdrop';
      backdrop.setAttribute('role', 'dialog');
      backdrop.setAttribute('aria-modal', 'true');
      backdrop.innerHTML = `
        <div class="modal-dialog">
          <div class="modal-header">
            <h3 class="modal-title" id="confirm-modal-title"></h3>
            <button type="button" class="action-icon-btn" id="confirm-modal-close" aria-label="Close modal">
              <i data-lucide="x"></i>
            </button>
          </div>
          <div class="modal-body">
            <p id="confirm-modal-message" style="color:var(--text-secondary)"></p>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" id="confirm-modal-cancel">Cancel</button>
            <button type="button" class="btn" id="confirm-modal-ok"></button>
          </div>
        </div>
      `;
      document.body.appendChild(backdrop);
    }

    const $backdrop = $(backdrop);
    $('#confirm-modal-title').text(title);
    $('#confirm-modal-message').text(message);
    const $ok = $('#confirm-modal-ok');
    $ok.text(confirmLabel);
    $ok.removeClass('btn-gold btn-danger').addClass(danger ? 'btn-danger' : 'btn-gold');

    const close = () => $backdrop.removeClass('is-open');

    $('#confirm-modal-close, #confirm-modal-cancel').off('click').on('click', close);
    $ok.off('click').on('click', function () {
      close();
      if (typeof onConfirm === 'function') onConfirm();
    });

    $backdrop.addClass('is-open');
    refreshIcons();
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function exportTransactionsToCSV(data) {
    const rows = [
      ['Type', 'Date', 'Category / Party', 'Source / Notes', 'Payment Method', 'Amount'],
    ];

    (data.incomes || []).forEach((i) => {
      rows.push(['Income', i.date, i.category, i.source || i.description || '', i.paymentMethod || '', i.amount]);
    });
    (data.expenses || []).forEach((e) => {
      rows.push(['Expense', e.date, e.category, e.description || '', e.paymentMethod || '', -Math.abs(Number(e.amount))]);
    });
    (data.udhaarGiven || []).forEach((u) => {
      rows.push(['Udhaar Given', u.date, u.personName, u.notes || '', 'Ledger', -Math.abs(Number(u.amount))]);
    });
    (data.udhaarTaken || []).forEach((u) => {
      rows.push(['Udhaar Taken', u.date, u.personName, u.notes || '', 'Ledger', Number(u.amount)]);
    });
    (data.repayments || []).forEach((r) => {
      const amt = r.direction === 'received' ? Number(r.amount) : -Math.abs(Number(r.amount));
      const label = r.direction === 'received' ? 'Repayment Received' : 'Repayment Made';
      rows.push([label, r.date, r.personName, r.notes || '', 'Ledger', amt]);
    });

    const csv = rows
      .map((cols) => cols.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `my-wallet-transactions-${global.WalletStorage.getTodayISO()}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function initLoginPage() {
    if (!document.getElementById('login-page')) return;

    const $loginForm = $('#login-form');
    const $signupForm = $('#signup-form');
    const $email = $('#login-email');
    const $password = $('#login-password');
    const $remember = $('#login-remember');

    const savedEmail = localStorage.getItem('my_wallet_remember_email');
    if (savedEmail) {
      $email.val(savedEmail);
      $remember.prop('checked', true);
    }

    function setAuthMode(mode) {
      const isSignup = mode === 'signup';
      $('.auth-tab-btn').each(function () {
        const active = $(this).data('auth-mode') === mode;
        $(this).toggleClass('is-active', active).attr('aria-selected', String(active));
      });

      if (isSignup) {
        $loginForm.attr('hidden', true);
        $signupForm.removeAttr('hidden');
        $('#auth-kicker').text('New Member');
        $('#auth-title').text('Create your wallet account');
        $('#auth-subtitle').text('Start a fresh personal ledger with your own opening balance and currency.');
        document.title = 'Sign Up — MY WALLET';
        const typedLoginEmail = ($email.val() || '').trim();
        if (typedLoginEmail && !$('#signup-email').val()) {
          $('#signup-email').val(typedLoginEmail);
        }
      } else {
        $signupForm.attr('hidden', true);
        $loginForm.removeAttr('hidden');
        $('#auth-kicker').text('Member Access');
        $('#auth-title').text('Log in to your ledger');
        $('#auth-subtitle').text('Enter your credentials to continue, or explore immediately with the seeded demo account.');
        document.title = 'Log In — MY WALLET';
      }

      global.WalletValidation.showFieldErrors($loginForm[0], {});
      global.WalletValidation.showFieldErrors($signupForm[0], {});
      refreshIcons();
    }

    $('[data-auth-mode]').on('click', function () {
      setAuthMode($(this).data('auth-mode'));
    });

    const params = new URLSearchParams(window.location.search);
    if (params.get('mode') === 'signup' || window.location.hash === '#signup') {
      setAuthMode('signup');
    }

    $('[data-toggle-password]').on('click', function () {
      const targetSelector = $(this).data('toggle-password');
      const $target = $(targetSelector);
      if (!$target.length) return;
      const isPwd = $target.attr('type') === 'password';
      $target.attr('type', isPwd ? 'text' : 'password');
      $(this)
        .attr('aria-label', isPwd ? 'Hide password' : 'Show password')
        .attr('aria-pressed', String(isPwd));
      $(this).html(`<i data-lucide="${isPwd ? 'eye-off' : 'eye'}"></i>`);
      refreshIcons();
    });

    $('#demo-login-btn').on('click', function () {
      const demo = global.WalletStorage.activateDemoSession();
      $email.val(demo.user.email || 'aarav.mehta@mywallet.in');
      $password.val('LuxuryVault2027');
      showToast('Demo session unlocked', 'Redirecting to your MY WALLET dashboard...', 'success');
      setTimeout(() => {
        window.location.href = 'dashboard.html';
      }, 450);
    });

    $loginForm.on('submit', function (e) {
      e.preventDefault();
      const email = ($email.val() || '').trim();
      const password = $password.val() || '';
      const errors = {};

      if (!global.WalletValidation.isValidEmail(email)) {
        errors.email = 'Enter a valid email address.';
      }
      if (password.length < 6) {
        errors.password = 'Password must be at least 6 characters.';
      }
      global.WalletValidation.showFieldErrors(this, errors);
      if (Object.keys(errors).length) return;

      const result = global.WalletStorage.authenticateAccount(email, password);
      if (!result.ok) {
        global.WalletValidation.showFieldErrors(this, {
          [result.field || 'email']: result.message,
        });
        if (result.needsSignup) {
          showToast('Sign up required', 'No account found with this email. Please Sign Up first.', 'warning', {
            skipLog: true,
          });
        }
        return;
      }

      if ($remember.is(':checked')) {
        localStorage.setItem('my_wallet_remember_email', email);
      } else {
        localStorage.removeItem('my_wallet_remember_email');
      }

      showToast('Welcome back', `Logged in as ${result.data.user.name}.`, 'success');
      setTimeout(() => {
        window.location.href = 'dashboard.html';
      }, 400);
    });

    $signupForm.on('submit', function (e) {
      e.preventDefault();
      const name = ($('#signup-name').val() || '').trim();
      const email = ($('#signup-email').val() || '').trim();
      const currency = $('#signup-currency').val() || 'INR';
      const rawOpening = ($('#signup-opening-balance').val() || '').trim();
      const openingBalance = rawOpening === '' ? '0' : rawOpening;
      const password = $('#signup-password').val() || '';
      const confirmPassword = $('#signup-confirm-password').val() || '';
      const errors = {};

      if (name.length < 2) {
        errors.name = 'Enter your full name (at least 2 characters).';
      }
      if (!global.WalletValidation.isValidEmail(email)) {
        errors.email = 'Enter a valid email address.';
      }
      if (!global.WalletValidation.isNonNegativeAmount(openingBalance)) {
        errors.openingBalance = 'Opening balance must be 0 or greater.';
      }
      if (password.length < 6) {
        errors.password = 'Password must be at least 6 characters.';
      }
      if (confirmPassword !== password) {
        errors.confirmPassword = 'Passwords do not match.';
      }

      global.WalletValidation.showFieldErrors(this, errors);
      if (Object.keys(errors).length) return;

      const result = global.WalletStorage.registerAccount({
        name,
        email,
        password,
        currency,
        openingBalance: Number(openingBalance),
      });

      if (!result.ok) {
        global.WalletValidation.showFieldErrors(this, {
          [result.field || 'email']: result.message,
        });
        return;
      }

      localStorage.setItem('my_wallet_remember_email', email);
      showToast('Account created', `Welcome to MY WALLET, ${name}!`, 'success');
      setTimeout(() => {
        window.location.href = 'dashboard.html';
      }, 450);
    });
  }

  function initSettingsPage() {
    if (!document.getElementById('settings-page')) return;

    function populateSettingsForm() {
      const data = global.WalletStorage.loadData();
      $('#settings-name').val(data.user.name || '');
      $('#settings-email').val(data.user.email || '');
      $('#settings-currency').val(data.user.currency || 'INR');
      $('#settings-opening-balance').val(data.user.openingBalance ?? 0);
      $('#settings-theme').val(data.user.theme || 'dark');
    }

    populateSettingsForm();

    $('#settings-profile-form').on('submit', function (e) {
      e.preventDefault();
      const name = $('#settings-name').val().trim();
      const email = $('#settings-email').val().trim();
      const currency = $('#settings-currency').val();
      const openingBalance = $('#settings-opening-balance').val();
      const theme = $('#settings-theme').val();

      const errors = {};
      if (!name) errors.name = 'Enter your full name.';
      if (!global.WalletValidation.isValidEmail(email)) errors.email = 'Enter a valid email address.';
      if (!global.WalletValidation.isNonNegativeAmount(openingBalance)) {
        errors.openingBalance = 'Opening balance must be 0 or greater.';
      }
      global.WalletValidation.showFieldErrors(this, errors);
      if (Object.keys(errors).length) return;

      const data = global.WalletStorage.loadData();
      data.user.name = name;
      data.user.email = email;
      data.user.currency = currency;
      data.user.currencySymbol = global.WalletStorage.CURRENCY_SYMBOLS[currency] || '₹';
      data.user.openingBalance = Number(openingBalance);
      data.user.theme = theme;
      global.WalletStorage.saveData(data);

      applyTheme(theme);
      updateSidebarBalance();
      showToast('Settings saved', 'Profile, currency, and opening balance updated.', 'success');
    });

    $('#settings-export-csv').on('click', function () {
      const data = global.WalletStorage.loadData();
      exportTransactionsToCSV(data);
      showToast('CSV exported', 'Downloaded complete transaction ledger.', 'success');
    });

    $('#settings-reset-demo').on('click', function () {
      showConfirmModal({
        title: 'Restore Demo Data',
        message: 'Replace your current browser records with the default MY WALLET demo dataset?',
        confirmLabel: 'Restore Demo Data',
        danger: true,
        onConfirm: function () {
          const restored = global.WalletStorage.resetDemoData();
          applyTheme(restored.user.theme || 'dark');
          populateSettingsForm();
          updateSidebarBalance();
          showToast('Demo data restored', 'Sample financial records reloaded.', 'success');
        },
      });
    });

    $('#settings-clear-all').on('click', function () {
      showConfirmModal({
        title: 'Clear All Records',
        message: 'Erase all transactions and Udhaar records? This cannot be undone.',
        confirmLabel: 'Clear Everything',
        danger: true,
        onConfirm: function () {
          global.WalletStorage.clearAllData();
          populateSettingsForm();
          updateSidebarBalance();
          showToast('Ledger cleared', 'All records removed from local storage.', 'warning');
        },
      });
    });
  }

  function initLandingFaq() {
    const $accordion = $('#faq-accordion');
    if (!$accordion.length) return;

    $accordion.on('click', '.faq-trigger', function () {
      const $trigger = $(this);
      const $item = $trigger.closest('.faq-item');
      const $panel = $('#' + $trigger.attr('aria-controls'));
      const willOpen = !$item.hasClass('is-open');

      $accordion.find('.faq-item').not($item).each(function () {
        const $other = $(this);
        $other.removeClass('is-open');
        $other.find('.faq-trigger').attr('aria-expanded', 'false');
        $other.find('.faq-panel').attr('hidden', true);
      });

      $item.toggleClass('is-open', willOpen);
      $trigger.attr('aria-expanded', String(willOpen));
      if (willOpen) {
        $panel.removeAttr('hidden');
      } else {
        $panel.attr('hidden', true);
      }
    });
  }

  const pageInits = [];
  let pjaxBound = false;
  let pjaxAbort = null;
  const loadedScriptUrls = new Set();

  function normalizePjaxPage(pathname) {
    if (global.WalletShell && typeof global.WalletShell.normalizePageName === 'function') {
      return global.WalletShell.normalizePageName(pathname);
    }
    const raw = String(pathname || '').split('/').pop() || 'index.html';
    return raw.includes('.') ? raw : `${raw}.html`;
  }

  function canUsePjax() {
    return (
      typeof window.fetch === 'function' &&
      typeof window.DOMParser === 'function' &&
      window.location &&
      window.location.protocol !== 'file:'
    );
  }

  function registerExistingScripts() {
    document.querySelectorAll('script[src]').forEach((s) => {
      try {
        loadedScriptUrls.add(new URL(s.getAttribute('src'), window.location.href).href);
      } catch (e) {}
    });
  }

  function loadScriptOnce(src) {
    let absUrl = src;
    try {
      absUrl = new URL(src, window.location.href).href;
    } catch (e) {}
    if (loadedScriptUrls.has(absUrl)) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = absUrl;
      script.onload = () => {
        loadedScriptUrls.add(absUrl);
        resolve();
      };
      script.onerror = () => reject(new Error(`Failed to load ${absUrl}`));
      document.body.appendChild(script);
    });
  }

  function registerPageInit(fn) {
    if (typeof fn !== 'function') return;
    if (!pageInits.includes(fn)) {
      pageInits.push(fn);
    }
  }

  function runPageInits() {
    pageInits.forEach((fn) => {
      try {
        fn();
      } catch (err) {
        console.error('Page init failed:', err);
      }
    });
  }

  async function navigateToAppPage(rawUrl, options = {}) {
    if (!requireAuthForShell()) return;
    const targetUrl = new URL(rawUrl, window.location.href);
    const sameRoute =
      targetUrl.pathname === window.location.pathname && targetUrl.search === window.location.search;

    if (sameRoute && !options.force) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (!canUsePjax()) {
      window.location.assign(targetUrl.href);
      return;
    }

    registerExistingScripts();
    if (pjaxAbort) pjaxAbort.abort();
    pjaxAbort = typeof AbortController === 'function' ? new AbortController() : null;

    try {
      const res = await fetch(targetUrl.href, {
        credentials: 'same-origin',
        signal: pjaxAbort ? pjaxAbort.signal : undefined,
      });
      if (!res.ok) {
        window.location.assign(targetUrl.href);
        return;
      }

      const html = await res.text();
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const incomingMain = doc.querySelector('#app-shell .main-wrapper > main.page-content');
      const currentMain = document.querySelector('#app-shell .main-wrapper > main.page-content');
      if (!incomingMain || !currentMain) {
        window.location.assign(targetUrl.href);
        return;
      }

      const incomingScripts = Array.from(doc.querySelectorAll('script[src]'))
        .map((s) => s.getAttribute('src'))
        .filter(Boolean);

      for (const src of incomingScripts) {
        await loadScriptOnce(src);
      }

      document
        .querySelectorAll('[data-pjax-modal], #daily-quick-modal, #edit-tx-modal, #repay-modal')
        .forEach((el) => el.remove());

      const importedMain = document.importNode(incomingMain, true);
      currentMain.replaceWith(importedMain);

      doc.querySelectorAll('body > .modal-backdrop').forEach((modalEl) => {
        const importedModal = document.importNode(modalEl, true);
        importedModal.setAttribute('data-pjax-modal', 'true');
        document.body.appendChild(importedModal);
      });

      if (doc.title) {
        document.title = doc.title;
      }

      if (options.push !== false) {
        window.history.pushState({ pjax: true }, '', targetUrl.pathname + targetUrl.search + targetUrl.hash);
      }

      const targetPage = normalizePjaxPage(targetUrl.pathname);
      if (global.WalletShell && typeof global.WalletShell.setActiveNav === 'function') {
        global.WalletShell.setActiveNav(targetPage);
      } else {
        $('#app-sidebar .nav-link').each(function () {
          $(this).toggleClass('is-active', $(this).attr('href') === targetPage);
        });
      }

      window.scrollTo(0, 0);
      refreshIcons();
      updateSidebarBalance();
      refreshNotificationUI();
      runPageInits();
    } catch (err) {
      if (err && err.name === 'AbortError') return;
      window.location.assign(targetUrl.href);
    }
  }

  let shellInitialized = false;
  let themeToggleBound = false;

  function bindThemeToggle() {
    if (themeToggleBound) return;
    themeToggleBound = true;
    $(document).on('click', '[data-theme-toggle]', function () {
      const data = global.WalletStorage.loadData();
      const next = data.user.theme === 'light' ? 'dark' : 'light';
      data.user.theme = next;
      global.WalletStorage.saveData(data);
      applyTheme(next);
      document.dispatchEvent(new CustomEvent('wallet:themeChanged', { detail: { theme: next } }));
      showToast(`Switched to ${next} theme`, 'Display preference updated.', 'info', {
        skipLog: !document.getElementById('app-shell'),
      });
    });
  }

  function initLandingAuthLinks() {
    if (!document.body || !document.body.classList || !document.body.classList.contains('landing-body')) {
      return;
    }

    function syncLandingLinks() {
      const target = isUserAuthenticated() ? 'dashboard.html' : 'login.html?mode=signup';
      $('[data-auth-dashboard]').attr('href', target);
    }

    syncLandingLinks();
    $(window).on('pageshow storage', syncLandingLinks);

    $(document).on('click', '[data-auth-dashboard]', function (e) {
      if (isUserAuthenticated()) return;
      e.preventDefault();
      window.location.href = 'login.html?mode=signup';
    });
  }

  function bootShell() {
    if (shellInitialized) return;
    shellInitialized = true;
    const data = global.WalletStorage.loadData();
    applyTheme(data.user.theme || 'dark');
    if (!requireAuthForShell()) return;
    renderAppShell();
  }

  if (document.readyState !== 'loading') {
    bootShell();
  }

  registerPageInit(initSettingsPage);

  $(function () {
    bootShell();
    if (!requireAuthForShell()) return;
    registerExistingScripts();
    bindThemeToggle();
    surfacePendingAlertToasts(global.WalletStorage.loadData());
    initLandingAuthLinks();
    initLandingFaq();
    initLoginPage();
    runPageInits();
  });

  global.WalletApp = {
    applyTheme,
    refreshIcons,
    formatDisplayDate,
    animateValue,
    animateCurrency,
    updateSidebarBalance,
    refreshNotificationUI,
    showToast,
    showConfirmModal,
    escapeHtml,
    exportTransactionsToCSV,
    registerPageInit,
    runPageInits,
    navigateToAppPage,
  };
})(window, jQuery);
