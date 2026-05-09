// This content script runs only on creditkarma.com (as defined in manifest.json).
// Creates a sidebar UI with navigation links.

(() => {
  const EXTENSION_TAG = "CreditKarmaHelper";

  function log(...args) {
    // Prefix logs so you can easily filter them in DevTools.
    // Example filter: `CreditKarmaHelper`
    // eslint-disable-next-line no-console
    console.log(`[${EXTENSION_TAG}]`, ...args);
  }

  function onDomReady(callback) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => callback(), {
        once: true
      });
    } else {
      callback();
    }
  }

  /**
   * Navigate to a route using client-side navigation (no full page reload)
   * Tries multiple methods to work with Credit Karma's SPA routing
   */
  function navigateToRoute(path) {
    log("Navigating to:", path);
    
    // Normalize path - ensure it starts with /
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    const fullPath = normalizedPath.startsWith('http') ? normalizedPath : `${window.location.origin}${normalizedPath}`;
    
    // Method 1: Try to find and click an existing Credit Karma link with this path
    // Look for links that match the path (exact or contains)
    const linkSelectors = [
      `a[href="${normalizedPath}"]`,
      `a[href="${fullPath}"]`,
      `a[href*="${normalizedPath}"]`,
      `a[href*="${normalizedPath.split('?')[0]}"]` // Without query params
    ];
    
    for (const selector of linkSelectors) {
      const existingLink = document.querySelector(selector);
      if (existingLink && existingLink.href) {
        log("Found existing Credit Karma link, clicking it");
        // Create a click event that bubbles
        const clickEvent = new MouseEvent('click', {
          view: window,
          bubbles: true,
          cancelable: true
        });
        existingLink.dispatchEvent(clickEvent);
        return;
      }
    }

    // Method 2: Try to use Credit Karma's router if accessible
    // Many SPAs expose router on window or React/React Router
    if (window.React && window.React.version) {
      // Try to find React Router
      const reactRoot = document.querySelector('#root, [data-reactroot], [id^="app"]');
      if (reactRoot && reactRoot._reactInternalInstance) {
        log("Detected React, attempting React Router navigation");
      }
    }

    // Method 3: Use history.pushState for SPA navigation
    try {
      const url = new URL(fullPath);
      const newPath = url.pathname + url.search + url.hash;
      
      // Use pushState to update URL without reload
      window.history.pushState({ path: newPath }, '', newPath);
      
      // Dispatch popstate event to trigger Credit Karma's router
      // This is how most SPAs detect route changes
      const popStateEvent = new PopStateEvent('popstate', {
        state: { path: newPath },
        bubbles: true
      });
      window.dispatchEvent(popStateEvent);
      
      // Also dispatch a custom navigation event that some routers listen to
      window.dispatchEvent(new CustomEvent('locationchange', {
        detail: { path: newPath }
      }));
      
      log("Used history.pushState for SPA navigation");
      
      // Give the router a moment, then check if navigation worked
      setTimeout(() => {
        if (window.location.pathname + window.location.search !== url.pathname + url.search) {
          log("Navigation may not have worked, page might need full reload");
        }
      }, 100);
      
    } catch (error) {
      log("Error with pushState, falling back to location:", error);
      // Fallback to full navigation
      window.location.href = fullPath;
    }
  }

  function createSidebar() {
    // Check if sidebar already exists
    if (document.getElementById("ck-helper-sidebar")) {
      log("Sidebar already exists.");
      return;
    }

    // Create sidebar container
    const sidebar = document.createElement("div");
    sidebar.id = "ck-helper-sidebar";
    sidebar.className = "ck-helper-sidebar";

    // Create sidebar header
    const header = document.createElement("div");
    header.className = "ck-helper-sidebar-header";
    header.innerHTML = `
      <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
      Mintuit
    `;
    sidebar.appendChild(header);

    // Create navigation links container
    const navContainer = document.createElement("nav");
    navContainer.className = "ck-helper-sidebar-nav";

    // Define navigation links grouped by section
    const sections = [
      {
        title: "Main",
        links: [
          { text: "Overview", path: "/networth", icon: `<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/></svg>` },
          { text: "Credit Score", path: "/credit-health/transunion/main", icon: `<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/></svg>` },
        ]
      },
      {
        title: "Wealth & Assets",
        links: [
          { text: "Cash", path: "/networth/accounts/cash", icon: `<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>` },
          { text: "Investments", path: "/networth/accounts/investments", icon: `<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"/></svg>` },
        ]
      },
      {
        title: "Debt & Liabilities",
        links: [
          { text: "Credit Cards", path: "/cards/overview", icon: `<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"/></svg>` },
          { text: "Loans", path: "/all-loans", icon: `<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/></svg>` },
        ]
      },
      {
        title: "Insights",
        links: [
          { text: "Cashflow", path: "/networth/cashflow", icon: `<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"/></svg>` },
          { text: "Spending", path: "/networth/cashflow/categories", icon: `<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 8v8m-4-5v5m-4-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>` },
          { text: "Last Month", path: "/networth/cashflow/timeframe", icon: `<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>` },
          { text: "Income", path: "/networth/cashflow/category?categoryId=163", icon: `<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>` },
          { text: "Fees", path: "/networth/cashflow/category?categoryId=163", icon: `<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>` },
        ]
      },
      {
        title: "Management",
        links: [
          { text: "Search Transactions", path: "/networth/transactions", icon: `<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>` },
          { text: "Manage Accounts", path: "/connect/manage-accounts?source=networth", icon: `<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/></svg>` },
          { text: "Add Accounts", path: "/connect/add-accounts", icon: `<svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"/></svg>` }
        ]
      }
    ];

    // Create links dynamically
    sections.forEach(section => {
      // Add section title
      if (section.title) {
        const titleEl = document.createElement("div");
        titleEl.className = "ck-helper-section-title";
        titleEl.textContent = section.title;
        navContainer.appendChild(titleEl);
      }

      // Add section links
      section.links.forEach(({ text, path, icon }) => {
        const link = document.createElement("a");
        link.href = path;
        link.className = "ck-helper-nav-link";
        
        // Setup link HTML with icon
        link.innerHTML = `
          <div class="ck-helper-nav-icon">${icon}</div>
          <span>${text}</span>
        `;
        
        link.addEventListener("click", (e) => {
          e.preventDefault();
          navigateToRoute(path);
        });
        navContainer.appendChild(link);
      });
    });

    sidebar.appendChild(navContainer);

    // Append sidebar to body
    document.body.appendChild(sidebar);

    // Add class to body to adjust main content
    document.body.classList.add("ck-helper-sidebar-active");

    log("Sidebar created and inserted into page.");
  }

  // Entry point
  onDomReady(() => {
    log("Content script loaded on:", window.location.href);
    createSidebar();
  });
})();


