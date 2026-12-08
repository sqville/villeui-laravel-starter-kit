/**
 * Ville UI + Inertia.js Client-Side Routing & History Coordinator (`vuiapp.Routing`).
 *
 * Bridges Laravel Inertia page payloads (`#app[data-page]`), `fetch()` X-Inertia
 * protocol visits (`visit`, `push`, `post`, `patch`, `put`, `delete`), and browser
 * `popstate` navigation with Ville UI's `PartLoader` stack views.
 */
ville.Class.define("vuiapp.Routing", {
  extend: ville.core.Object,

  construct(initialPage) {
    this.base(arguments);
    this.__routes = {
      get: new Map(),
      post: new Map(),
      put: new Map(),
      delete: new Map()
    };
    this.__currentPage = initialPage || {
      component: "Welcome",
      props: { auth: { user: null } },
      url: "/",
      version: "1.0.0"
    };

    const self = this;
    this.__router = {
      push({ url, page }) {
        if (!url) return;
        const nextState = {
          page: Object.assign({}, self.__currentPage, page || {}, { url })
        };
        if (typeof window !== "undefined" && window.history) {
          window.history.pushState(nextState, "", url);
        }
        self.__currentPage = nextState.page;
      },

      async visit(url, options = {}) {
        const method = String(options.method || "get").toUpperCase();
        const headers = Object.assign(
          {
            Accept: "text/html, application/xhtml+xml",
            "X-Requested-With": "XMLHttpRequest",
            "X-Inertia": "true",
            "X-Inertia-Version": self.__currentPage?.version || ""
          },
          options.headers || {}
        );

        const csrfMeta =
          typeof document !== "undefined"
            ? document.querySelector('meta[name="csrf-token"]')
            : null;
        if (csrfMeta && csrfMeta.getAttribute("content")) {
          headers["X-CSRF-TOKEN"] = csrfMeta.getAttribute("content");
        } else if (typeof document !== "undefined" && document.cookie) {
          const xsrfMatch = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/);
          if (xsrfMatch) {
            headers["X-XSRF-TOKEN"] = decodeURIComponent(xsrfMatch[1]);
          }
        }

        const fetchInit = {
          method,
          headers,
          credentials: "same-origin"
        };

        if (options.data && method !== "GET" && method !== "HEAD") {
          headers["Content-Type"] = "application/json";
          fetchInit.body = JSON.stringify(options.data);
        }

        try {
          const response = await fetch(url, fetchInit);
          const contentType = response.headers.get("content-type") || "";
          const isInertiaJson =
            response.headers.get("x-inertia") === "true" ||
            contentType.includes("application/json");

          if (response.status === 409 && response.headers.get("x-inertia-location")) {
            window.location.href = response.headers.get("x-inertia-location");
            return;
          }

          if (isInertiaJson) {
            const payload = await response.json();
            if (!response.ok || (payload.props && payload.props.errors && Object.keys(payload.props.errors).length > 0)) {
              if (typeof options.onError === "function") {
                options.onError(payload.props?.errors || payload);
              }
              return payload;
            }
            self.__currentPage = payload;
            if (typeof window !== "undefined" && window.history) {
              if (options.replace) {
                window.history.replaceState({ page: payload }, "", payload.url || url);
              } else {
                window.history.pushState({ page: payload }, "", payload.url || url);
              }
            }
            if (typeof options.onSuccess === "function") {
              options.onSuccess(payload);
            }
            return payload;
          }

          if (response.ok) {
            if (typeof options.onSuccess === "function") {
              options.onSuccess(self.__currentPage);
            }
            return self.__currentPage;
          } else if (typeof options.onError === "function") {
            options.onError({ status: response.status });
          }
        } catch (err) {
          if (typeof options.onError === "function") {
            options.onError(err);
          }
        }
      }
    };

    if (typeof window !== "undefined") {
      if (window.history && this.__currentPage) {
        window.history.replaceState({ page: this.__currentPage }, "", this.__currentPage.url || window.location.pathname);
      }
      window.addEventListener(
        "popstate",
        (event) => {
          const page = event.state?.page;
          const targetUrl = page?.url || window.location.pathname;
          if (page) {
            this.__currentPage = page;
          }
          this.execute(targetUrl);
        },
        { signal: this.getDestroySignal() }
      );
    }
  },

  members: {
    __routes: null,
    __router: null,
    __currentPage: null,

    getRouter() {
      return this.__router;
    },

    getCurrentPage() {
      return this.__currentPage;
    },

    setCurrentPage(page) {
      this.__currentPage = page;
    },

    onGet(route, handler, scope) {
      if (!route || typeof handler !== "function") return null;
      this.__routes.get.set(route, { handler, scope: scope || this });
      return route;
    },

    on(route, handler, scope) {
      return this.onGet(route, handler, scope);
    },

    executeGet(path, customData) {
      const entry = this.__routes.get.get(path);
      if (entry && typeof entry.handler === "function") {
        entry.handler.call(entry.scope, { path, customData });
      }
    },

    execute(path, customData) {
      this.executeGet(path, customData);
    }
  }
});
