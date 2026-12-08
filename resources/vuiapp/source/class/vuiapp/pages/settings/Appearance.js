/**
 * Appearance Settings Tab Page (`vuiapp.pages.settings.Appearance` inside `Part: app.SettingsView`).
 */
ville.Class.define("vuiapp.pages.settings.Appearance", {
  extend: ville.ui.tabview.Page,
  include: [vuiapp.pages.MPage],

  construct() {
    const pageName = "Appearance settings";
    this.base(arguments, "Appearance");

    this.setPageName(pageName);
    this.setComponentName("settings.Appearance");
    this.setPageUrl("/settings/appearance");

    const stack = new ville.ui.core.Box("div");
    stack.addClass("vui-settings-form");

    const heading = new ville.ui.typography.Title("Appearance settings", 3);
    heading.setStyles({ fontSize: "1rem", fontWeight: "600", margin: "0" });
    const sub = new ville.ui.typography.Text(
      "Update your account's appearance settings"
    );
    sub.setStyles({
      color: "var(--vui-text-secondary)",
      fontSize: "0.875rem",
      margin: "0"
    });

    const segmentedBar = new ville.ui.core.Box("div");
    segmentedBar.addClass("vui-segmented-group");

    const app = ville.core.Init.getApplication();

    const btnLight = new ville.ui.form.Button("Light", "SUN");
    btnLight.setSize("sm");
    const btnDark = new ville.ui.form.Button("Dark", "MOON");
    btnDark.setSize("sm");
    const btnSystem = new ville.ui.form.Button("System", "MONITOR");
    btnSystem.setSize("sm");

    const syncButtons = () => {
      const mode =
        app && typeof app.getAppearanceMode === "function"
          ? app.getAppearanceMode()
          : "system";
      btnLight.setVariant(mode === "light" ? "filled" : "subtle");
      btnDark.setVariant(mode === "dark" ? "filled" : "subtle");
      btnSystem.setVariant(mode === "system" ? "filled" : "subtle");
    };

    const setMode = (mode) => {
      if (app && typeof app.applyAppearanceMode === "function") {
        app.applyAppearanceMode(mode, true);
      }
      syncButtons();
    };

    btnLight.addListener("execute", () => setMode("light"));
    btnDark.addListener("execute", () => setMode("dark"));
    btnSystem.addListener("execute", () => setMode("system"));
    syncButtons();

    segmentedBar.add(btnLight, btnDark, btnSystem);
    stack.add(heading, sub, segmentedBar);
    this.add(stack);
  }
});
