/**
 * Main Application Class of the Ville UI Laravel Starter Kit (`vuiapp.Application`).
 *
 * Iteration 1:
 *  - Client-side Inertia root (`#app[data-page]`), zero SSR.
 *  - Divided into 9 on-demand Parts as defined in `resources/vuiapp/compile.json`
 *    (`boot`, `Welcome`, `Dashboard`, `app.AppShell`, `auth.Login`, `auth.Register`,
 *    `auth.ForgotPassword`, `auth.ConfirmPassword`, `app.SettingsView`), loaded
 *    lazily via `ville.io.PartLoader.require([partName], ...)`.
 *  - Styled by a single pre-bundled CSS stylesheet (`villeui.css`).
 */
ville.Class.define("vuiapp.Application", {
  extend: ville.ui.application.Standalone,

  members: {
    __routing: null,
    __stack: null,
    __app: null,
    __appearanceMode: "system",

    main() {
      this.base(arguments);

      this._initAppearance();

      const approot = this.getRoot();
      const rootViewId =
        ville.core.Environment.get("inertia.rootView") || "app";
      const rootEl =
        typeof document !== "undefined"
          ? document.getElementById(rootViewId)
          : null;

      let initialPage = {
        component: "Welcome",
        props: { auth: { user: null } },
        url: "/",
        version: "1.0.0"
      };

      let rawPageJson = null;
      if (typeof document !== "undefined") {
        const scriptEl = document.querySelector(
          `script[data-page="${rootViewId}"][type="application/json"]`
        );
        if (scriptEl && scriptEl.textContent) {
          rawPageJson = scriptEl.textContent;
        } else if (rootEl && rootEl.dataset && rootEl.dataset.page) {
          rawPageJson = rootEl.dataset.page;
        }
      }

      if (rawPageJson) {
        try {
          initialPage = JSON.parse(rawPageJson);
        } catch (err) {
          this.error("Failed to parse initial Inertia data-page JSON:", err);
        }
      }

      this.initRouting(initialPage);

      const authedUser = initialPage?.props?.auth?.user;
      const curPage = this.__routing.getCurrentPage();
      const rawComponent = curPage?.component || "Welcome";
      const normalizedPart = rawComponent.replace(/\//g, ".");
      const isFullWindowPage =
        normalizedPart === "Welcome" || normalizedPart.startsWith("auth.");

      if (!authedUser || isFullWindowPage) {
        this.showFullWindowPart(normalizedPart, curPage);
      } else {
        this.initAppShell();
      }
    },

    showFullWindowPart(component, nextPage) {
      if (nextPage && this.__routing) {
        this.__routing.setCurrentPage(nextPage);
      }
      if (this.__app) {
        this.__app.destroy();
        this.__app = null;
      }
      const normalizedPart = (component || "Welcome").replace(/\//g, ".");
      ville.io.PartLoader.require(
        [normalizedPart],
        () => {
          if (!this.__stack) {
            this.__stack = new ville.ui.container.Stack();
            this.getRoot().add(this.__stack, { edge: 0 });
          }
          let pageInstance = this.getLoadedStackPart(normalizedPart);
          if (!pageInstance) {
            const PageClazz =
              ville.Class.getByName(`vuiapp.pages.${normalizedPart}`) ||
              ville.Class.getByName("vuiapp.pages.Welcome");
            pageInstance = new PageClazz();
            this.__stack.add(pageInstance);
          }
          this.__stack.setSelection([pageInstance]);
        },
        this
      );
    },

    _initAppearance() {
      let savedMode = "system";
      try {
        const stored = window.localStorage.getItem("appearance");
        if (stored === "light" || stored === "dark" || stored === "system") {
          savedMode = stored;
        }
      } catch (_) {}

      this.applyAppearanceMode(savedMode, false);

      if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
        const mq = window.matchMedia("(prefers-color-scheme: dark)");
        const onChange = () => {
          if (this.__appearanceMode === "system") {
            this.applyAppearanceMode("system", false);
          }
        };
        if (typeof mq.addEventListener === "function") {
          mq.addEventListener("change", onChange);
        }
      }
    },

    getAppearanceMode() {
      return this.__appearanceMode || "system";
    },

    applyAppearanceMode(mode, persist = true) {
      const normalized =
        mode === "light" || mode === "dark" || mode === "system" ? mode : "system";
      this.__appearanceMode = normalized;

      if (persist && typeof window !== "undefined") {
        try {
          window.localStorage.setItem("appearance", normalized);
        } catch (_) {}
        if (typeof document !== "undefined") {
          document.cookie = `appearance=${normalized}; path=/; max-age=31536000; SameSite=Lax`;
        }
      }

      let effectiveScheme = normalized;
      if (normalized === "system") {
        const prefersDark =
          typeof window !== "undefined" &&
          typeof window.matchMedia === "function" &&
          window.matchMedia("(prefers-color-scheme: dark)").matches;
        effectiveScheme = prefersDark ? "dark" : "light";
      }

      const isDark = effectiveScheme === "dark";
      if (typeof document !== "undefined" && document.documentElement) {
        const root = document.documentElement;
        root.classList.toggle("dark", isDark);
        root.classList.toggle("light", !isDark);
        root.setAttribute("data-mantine-color-scheme", effectiveScheme);
        root.setAttribute("data-ville-color-scheme", effectiveScheme);
      }

      if (
        ville.ui &&
        ville.ui.theme &&
        ville.ui.theme.manager &&
        ville.ui.theme.manager.Meta
      ) {
        ville.ui.theme.manager.Meta.getInstance().setColorScheme(effectiveScheme);
      }
    },

    initRouting(initialPage) {
      if (!this.__routing) {
        this.__routing = new vuiapp.Routing(initialPage);
      }
    },

    getRouting() {
      return this.__routing;
    },

    getStack() {
      return this.__stack ?? this.__app;
    },

    initAppShell() {
      if (this.__stack) {
        this.__stack.destroy();
        this.__stack = null;
      }

      ville.io.PartLoader.require(
        ["app.AppShell"],
        () => {
          this.__app = new ville.ui.container.Stack();
          const appShell = new vuiapp.pages.app.AppShell();
          this.__app.add(appShell);
          this.__app.setSelection([appShell]);
          this.getRoot().add(this.__app, { edge: 0 });
        },
        this
      );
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

    LoadStackPart(component, callingPage) {
      ville.io.PartLoader.require(
        [component],
        () => {
          if (!this.__stack) {
            this.__stack = new ville.ui.container.Stack();
            this.getRoot().add(this.__stack, { edge: 0 });
          }
          let compPage = this.getLoadedStackPart(component);
          if (!compPage) {
            const PageClazz = ville.Class.getByName(`vuiapp.pages.${component}`);
            if (!PageClazz) return;
            compPage = new PageClazz();
            this.__stack.add(compPage);
          }
          this.__stack.setSelection([compPage]);
          if (callingPage && typeof callingPage.getPageUrl === "function") {
            this.__routing.on(callingPage.getPageUrl(), () => {
              this.__stack.setSelection([callingPage]);
            });
          }
          this.__routing.getRouter().push({ url: compPage.getPageUrl() });
        },
        this
      );
    }
  }
});
