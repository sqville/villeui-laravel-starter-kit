/**
 * Authenticated Application Shell (`Part: app.AppShell`).
 *
 * Semantic WAI-ARIA landmark CSS Grid (`<nav aria-label="Primary">`,
 * `<header>`, `<main id="main-content">`) matching WTM Demo and Laravel 13:
 *  - Collapsible desktop sidebar + mobile slide-out drawer (`<= 768px`)
 *  - Pinned top `<header>` with sidebar toggle and semantic `Breadcrumbs`
 *  - Independently scrollable `<main>` hosting `Dashboard` & `app.SettingsView`
 *  - Bottom sidebar footer with Documentation link and user menu popover
 */
ville.Class.define("vuiapp.pages.app.AppShell", {
  extend: ville.ui.core.Box,

  construct() {
    this.base(arguments, "div");
    this.addClass("vui-appshell-grid");

    const routing = ville.core.Init.getApplication().getRouting();
    const currentPage = routing.getCurrentPage() || {};
    const authUser = currentPage?.props?.auth?.user || {
      name: "Authenticated User",
      email: "user@example.com"
    };

    const computeInitials = (nameStr) => {
      const clean = String(nameStr || "U").trim();
      const parts = clean.split(/\s+/).filter(Boolean);
      if (parts.length === 0) return "U";
      if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
      return (parts[0][0] + parts[1][0]).toUpperCase();
    };

    this.__isCollapsed = false;
    this.__mobileDrawerOpen = false;
    this.__popoverOpen = false;

    // 1. Primary left navigation sidebar
    this.__primaryNav = new ville.ui.core.Box("nav");
    this.__primaryNav.addClass("vui-sidebar");
    this.__primaryNav.setAttribute("aria-label", "Primary");

    this.__mobileBackdrop = new ville.ui.core.Box("div");
    this.__mobileBackdrop.addClass("vui-mobile-sidebar-backdrop");
    this.__mobileBackdrop.setAttribute("aria-hidden", "true");
    this.__mobileBackdrop.getContentElement().addListener("click", () => {
      this._setMobileDrawerOpen(false);
    });

    const navTop = new ville.ui.core.Box("div");
    navTop.addClass("vui-sidebar-top");

    const brandRow = new ville.ui.core.Box("div");
    brandRow.addClass("vui-brand-row");
    const brandLogo = new vuiapp.components.LogoAnchor("/dashboard");
    brandLogo.addListener("click", (e) => {
      if (e && typeof e.preventDefault === "function") e.preventDefault();
      this._setMobileDrawerOpen(false);
      this.openPage("Dashboard", "/dashboard");
    });
    const brandTitle = new ville.ui.basic.Label("Laravel Starter Kit");
    brandTitle.addClass("vui-brand-title");
    brandRow.add(brandLogo, brandTitle);

    const sectionLabel = new ville.ui.basic.Label("Platform");
    sectionLabel.addClass("vui-sidebar-section-label");

    this.__navDashboard = new ville.ui.navigation.NavLink(
      "Dashboard",
      null,
      "DASHBOARD",
      "button"
    );
    this.__navDashboard.addListener("execute", () => {
      this._setMobileDrawerOpen(false);
      this.openPage("Dashboard", "/dashboard");
    });

    navTop.add(brandRow, sectionLabel, this.__navDashboard);

    // Sidebar Footer (Documentation link + User Menu Popover)
    const navFooter = new ville.ui.core.Box("div");
    navFooter.addClass("vui-sidebar-footer");

    const footerLinks = new ville.ui.core.Box("div");
    footerLinks.addClass("vui-sidebar-footer-links");

    const docsAnchor = new ville.ui.navigation.Anchor("Documentation ↗");
    docsAnchor.addClass("vui-footer-link");
    docsAnchor.setHref("https://laravel.com/docs/starter-kits");
    docsAnchor.getContentElement().setAttribute("target", "_blank");
    docsAnchor.getContentElement().setAttribute("rel", "noopener noreferrer");

    footerLinks.add(docsAnchor);

    this.__userPopover = new ville.ui.core.Box("div");
    this.__userPopover.addClass("vui-user-popover");
    this.__userPopover.exclude();

    const popHeader = new ville.ui.core.Box("div");
    popHeader.addClass("vui-user-popover-header");
    const popAvatar = new ville.ui.basic.Label(computeInitials(authUser.name));
    popAvatar.addClass("vui-user-avatar");
    const popMeta = new ville.ui.core.Box("div");
    popMeta.addClass("vui-user-popover-meta");
    const popName = new ville.ui.basic.Label(authUser.name || "Authenticated User");
    popName.addClass("vui-user-popover-name");
    const popEmail = new ville.ui.basic.Label(authUser.email || "");
    popEmail.addClass("vui-user-popover-email");
    popMeta.add(popName, popEmail);
    popHeader.add(popAvatar, popMeta);

    const popSettingsBtn = new ville.ui.navigation.NavLink(
      "Settings",
      null,
      "SETTINGS",
      "button"
    );
    popSettingsBtn.addListener("execute", () => {
      this._setUserPopoverOpen(false);
      this._setMobileDrawerOpen(false);
      this.openPage("app.SettingsView", "/settings/profile");
    });

    const popLogoutBtn = new ville.ui.navigation.NavLink(
      "Log out",
      null,
      "LOGOUT",
      "button"
    );
    popLogoutBtn.addListener("execute", () => {
      this._setUserPopoverOpen(false);
      this._setMobileDrawerOpen(false);
      routing.getRouter().visit("/logout", {
        method: "post",
        onSuccess: () => {
          window.location.href = "/";
        }
      });
    });

    this.__userPopover.add(popHeader, popSettingsBtn, popLogoutBtn);

    this.__userTrigger = new ville.ui.core.Box("button");
    this.__userTrigger.addClass("vui-user-trigger");
    this.__userTrigger.setAttribute("type", "button");

    const triggerLeft = new ville.ui.layout.HGroup();
    triggerLeft.setGap("xs");
    triggerLeft.setStyles({ alignItems: "center", minWidth: "0", flex: "1" });
    const triggerAvatar = new ville.ui.basic.Label(computeInitials(authUser.name));
    triggerAvatar.addClass("vui-user-avatar");
    const triggerName = new ville.ui.basic.Label(authUser.name || "Authenticated User");
    triggerName.addClass("vui-user-trigger-text");
    triggerLeft.add(triggerAvatar, triggerName);

    const chevronWrap = new ville.ui.core.Box("span");
    chevronWrap.addClass("vui-user-trigger-chevron");
    if (ville.ui.icon && ville.ui.icon.Default) {
      const upDownIconEl = ville.ui.icon.Default.createElement("CHEVRON_UP_DOWN", {
        size: 15
      });
      if (upDownIconEl) {
        chevronWrap.getContentElement().add(upDownIconEl);
      }
    }

    this.__userTrigger.add(triggerLeft, chevronWrap);
    this.__userTrigger.getContentElement().addListener("click", (e) => {
      if (e && typeof e.stopPropagation === "function") e.stopPropagation();
      this._setUserPopoverOpen(!this.__popoverOpen);
    });

    if (typeof document !== "undefined") {
      this.__onDocumentOutsideClick = (evt) => {
        if (!this.__popoverOpen) return;
        const target = evt && evt.target ? evt.target : null;
        const popDom = this.__userPopover
          ? this.__userPopover.getContentElement().getDomElement()
          : null;
        const trigDom = this.__userTrigger
          ? this.__userTrigger.getContentElement().getDomElement()
          : null;
        if (
          target &&
          ((popDom && popDom.contains(target)) ||
            (trigDom && trigDom.contains(target)))
        ) {
          return;
        }
        this._setUserPopoverOpen(false);
      };
      document.addEventListener("pointerdown", this.__onDocumentOutsideClick, true);
      document.addEventListener("keydown", (evt) => {
        if (!evt || evt.key !== "Escape") return;
        if (this.__popoverOpen) {
          this._setUserPopoverOpen(false);
        }
        if (this.__mobileDrawerOpen) {
          this._setMobileDrawerOpen(false);
        }
      });
    }

    navFooter.add(footerLinks, this.__userPopover, this.__userTrigger);
    this.__primaryNav.add(navTop, navFooter);

    // 2. Pinned top header
    this.__topHeader = new ville.ui.core.Box("header");
    this.__topHeader.addClass("vui-topbar");

    const topbarLeft = new ville.ui.core.Box("div");
    topbarLeft.addClass("vui-topbar-left");

    const btnToggleSidebar = new ville.ui.form.ActionIcon("SIDEBAR", "subtle");
    btnToggleSidebar.setAriaLabel("Toggle sidebar");
    btnToggleSidebar.addListener("execute", () => {
      if (this._isMobileViewport()) {
        this._setMobileDrawerOpen(!this.__mobileDrawerOpen);
        return;
      }
      this.__isCollapsed = !this.__isCollapsed;
      this.__primaryNav.setAttribute(
        "data-collapsed",
        this.__isCollapsed ? "true" : "false"
      );
      this.setAttribute(
        "data-sidebar-collapsed",
        this.__isCollapsed ? "true" : "false"
      );
    });

    this.__breadcrumbs = new ville.ui.navigation.Breadcrumbs(
      [{ label: "Dashboard", current: true }],
      ">"
    );

    topbarLeft.add(btnToggleSidebar, this.__breadcrumbs);
    this.__topHeader.add(topbarLeft);

    // 3. Main scrollable content
    this.__mainArea = new ville.ui.core.Box("main");
    this.__mainArea.addClass("vui-main-content");
    this.__mainArea.setDomId("main-content");
    this.__mainArea.setAttribute("tabindex", "-1");
    this.__mainArea.getContentElement().addListener("click", () => {
      if (this.__popoverOpen) {
        this._setUserPopoverOpen(false);
      }
    });

    this.__stack = new ville.ui.container.Stack();
    this.__stack.setStyles({ width: "100%", flex: "1 1 auto" });
    this.__mainArea.add(this.__stack);

    this.add(
      this.__primaryNav,
      this.__mobileBackdrop,
      this.__topHeader,
      this.__mainArea
    );

    const rawComponent = (currentPage.component || "Dashboard").replace(/\//g, ".");
    if (rawComponent.startsWith("settings") || rawComponent === "app.SettingsView") {
      this.openPage("app.SettingsView", currentPage.url || "/settings/profile", false);
    } else {
      this.openPage("Dashboard", "/dashboard", false);
    }
  },

  members: {
    __primaryNav: null,
    __mobileBackdrop: null,
    __topHeader: null,
    __mainArea: null,
    __stack: null,
    __breadcrumbs: null,
    __navDashboard: null,
    __userPopover: null,
    __userTrigger: null,
    __isCollapsed: false,
    __mobileDrawerOpen: false,
    __popoverOpen: false,

    _isMobileViewport() {
      return (
        typeof window !== "undefined" &&
        typeof window.matchMedia === "function" &&
        window.matchMedia("(max-width: 768px)").matches
      );
    },

    _setMobileDrawerOpen(open) {
      this.__mobileDrawerOpen = Boolean(open);
      this.setAttribute(
        "data-mobile-drawer-open",
        this.__mobileDrawerOpen ? "true" : "false"
      );
      this.__primaryNav.setAttribute(
        "data-mobile-open",
        this.__mobileDrawerOpen ? "true" : "false"
      );
      if (!this.__mobileDrawerOpen) {
        this._setUserPopoverOpen(false);
      }
    },

    _setUserPopoverOpen(open) {
      this.__popoverOpen = Boolean(open);
      this.__userTrigger.setAttribute(
        "data-open",
        this.__popoverOpen ? "true" : "false"
      );
      if (this.__popoverOpen) {
        this.__userPopover.show();
      } else {
        this.__userPopover.exclude();
      }
    },

    setHeaderTitle(title) {
      const clean = title || "Dashboard";
      if (this.__breadcrumbs) {
        this.__breadcrumbs.setItems([{ label: clean, current: true }]);
      }
      if (typeof document !== "undefined") {
        document.title = `${clean} - Laravel`;
      }
    },

    getLoadedStackPart(component) {
      if (!this.__stack) return null;
      for (const stackObj of this.__stack.getSelectables()) {
        if (
          typeof stackObj.getComponentName === "function" &&
          stackObj.getComponentName() === component
        ) {
          return stackObj;
        }
      }
      return null;
    },

    openPage(component, nextUrl, pushHistory = true) {
      const routing = ville.core.Init.getApplication().getRouting();
      const targetPart =
        component === "app.SettingsView" ? "app.SettingsView" : "Dashboard";

      ville.io.PartLoader.require(
        [targetPart],
        () => {
          let compPage = this.getLoadedStackPart(targetPart);
          if (!compPage) {
            const PageClazz = ville.Class.getByName(`vuiapp.pages.${targetPart}`);
            if (!PageClazz) return;
            compPage = new PageClazz(nextUrl);
            if (
              targetPart === "app.SettingsView" &&
              typeof compPage.addListener === "function"
            ) {
              compPage.addListener("changeSubTab", (e) => {
                const info = e.getData() || {};
                if (info.title) {
                  this.setHeaderTitle(info.title);
                }
                if (info.url && routing && routing.getRouter) {
                  routing.getRouter().push({ url: info.url });
                }
              });
            }
            this.__stack.add(compPage);
          } else if (
            targetPart === "app.SettingsView" &&
            typeof compPage.selectByUrl === "function"
          ) {
            compPage.selectByUrl(nextUrl || "/settings/profile");
          }

          this.__stack.setSelection([compPage]);

          const isDashboard = targetPart === "Dashboard";
          if (this.__navDashboard) {
            this.__navDashboard.setActive(isDashboard);
          }

          const activeTitle =
            typeof compPage.getPageName === "function"
              ? compPage.getPageName()
              : isDashboard
              ? "Dashboard"
              : "Profile settings";
          this.setHeaderTitle(activeTitle);

          if (pushHistory && nextUrl && routing && routing.getRouter) {
            routing.getRouter().push({ url: nextUrl });
          }

          const mainDom = this.__mainArea.getContentElement().getDomElement();
          if (mainDom) {
            mainDom.scrollTop = 0;
          }
        },
        this
      );
    }
  }
});
