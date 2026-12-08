/**
 * Settings View Container (`Part: app.SettingsView`).
 *
 * Renders a left-bar `ville.ui.tabview.TabView("left", "default")` hosting the
 * four settings tab pages (`settings.Profile`, `settings.Password`,
 * `settings.TwoFactor`, `settings.Appearance`).
 *
 * Enforces Laravel's `RequirePassword` confirmation gate before displaying
 * the Two-Factor Auth tab controls.
 */
ville.Class.define("vuiapp.pages.app.SettingsView", {
  extend: ville.ui.core.Box,
  include: [vuiapp.pages.MPage],

  events: {
    /** Fired when the user selects a different Settings sub-tab. */
    changeSubTab: "qx.event.type.Data"
  },

  construct(nextUrl) {
    this.base(arguments, "div");
    this.addClass("vui-settings-container");

    this.setComponentName("app.SettingsView");
    this.setPageName("Profile settings");
    this.setPageUrl(nextUrl || "/settings/profile");

    this.__twoFactorUnlocked = nextUrl === "/settings/two-factor";
    this.__suppressChange = false;

    const headerStack = new ville.ui.layout.VStack("flex-start");
    headerStack.setGap("xs");
    const viewTitle = new ville.ui.typography.Title("Settings", 2);
    viewTitle.setStyles({ fontSize: "1.35rem", fontWeight: "600", margin: "0" });
    const viewDesc = new ville.ui.typography.Text(
      "Manage your profile and account settings"
    );
    viewDesc.setStyles({
      color: "var(--vui-text-secondary)",
      fontSize: "0.875rem"
    });
    headerStack.add(viewTitle, viewDesc);

    const settingsConfig = ville.core.Environment.get("vuiapp.pages.settings") || [
      ["settings.Profile", "/settings/profile"],
      ["settings.Password", "/settings/password"],
      ["settings.TwoFactor", "/settings/two-factor"],
      ["settings.Appearance", "/settings/appearance"]
    ];

    const settingsTabView = (this.__tabview = new ville.ui.tabview.TabView(
      "left",
      "default"
    ));
    settingsTabView.setStyles({ width: "100%", minHeight: "24rem" });

    this.__pagesByUrl = {};
    let matchedTabPage = null;

    for (const entry of settingsConfig) {
      const PageClazz = ville.Class.getByName(`vuiapp.pages.${entry[0]}`);
      if (!PageClazz) continue;
      const tabPage = new PageClazz(entry);
      const uri = entry[1];
      this.__pagesByUrl[uri] = tabPage;

      if (uri === nextUrl) {
        matchedTabPage = tabPage;
      }
      settingsTabView.add(tabPage);
    }

    if (matchedTabPage) {
      settingsTabView.setSelection([matchedTabPage]);
      this.setPageName(matchedTabPage.getPageName());
    }

    settingsTabView.addListener("changeSelection", (e) => {
      if (this.__suppressChange) return;
      const oldSel = e.getOldData && e.getOldData()[0];
      const sel = settingsTabView.getSelection();
      const activePage = sel && sel[0];
      if (!activePage) return;

      const title =
        typeof activePage.getPageName === "function"
          ? activePage.getPageName()
          : "Settings";
      const url =
        typeof activePage.getPageUrl === "function"
          ? activePage.getPageUrl()
          : "/settings/profile";

      // Gate Two-Factor Auth behind Laravel's RequirePassword middleware
      if (url === "/settings/two-factor" && !this.__twoFactorUnlocked) {
        if (oldSel) {
          this.__suppressChange = true;
          settingsTabView.setSelection([oldSel]);
          this.__suppressChange = false;
        }
        const app = ville.core.Init.getApplication();
        const routing = app.getRouting();
        routing.getRouter().visit("/settings/two-factor", {
          method: "get",
          onSuccess: (nextPage) => {
            const comp = (nextPage && nextPage.component ? nextPage.component : "").replace(
              /\//g,
              "."
            );
            if (
              comp === "auth.ConfirmPassword" ||
              (nextPage && nextPage.url === "/user/confirm-password")
            ) {
              app.showFullWindowPart("auth.ConfirmPassword", nextPage);
              return;
            }
            this.__twoFactorUnlocked = true;
            if (nextPage && nextPage.props && typeof activePage.syncFromProps === "function") {
              activePage.syncFromProps(nextPage.props);
            }
            this.__suppressChange = true;
            settingsTabView.setSelection([activePage]);
            this.__suppressChange = false;
            this.setPageName(title);
            this.setPageUrl(url);
            this.fireDataEvent("changeSubTab", { title, url });
          },
          onError: () => {
            window.location.href = "/settings/two-factor";
          }
        });
        return;
      }

      this.setPageName(title);
      this.setPageUrl(url);
      this.fireDataEvent("changeSubTab", { title, url });
    });

    this.add(headerStack, settingsTabView);
  },

  members: {
    __tabview: null,
    __pagesByUrl: null,
    __twoFactorUnlocked: false,
    __suppressChange: false,

    getTabView() {
      return this.__tabview;
    },

    selectByUrl(url) {
      const target = this.__pagesByUrl && this.__pagesByUrl[url];
      if (target && this.__tabview) {
        if (url === "/settings/two-factor") {
          this.__twoFactorUnlocked = true;
        }
        this.__suppressChange = true;
        this.__tabview.setSelection([target]);
        this.__suppressChange = false;
        this.setPageName(target.getPageName());
        this.setPageUrl(url);
      }
    }
  }
});
