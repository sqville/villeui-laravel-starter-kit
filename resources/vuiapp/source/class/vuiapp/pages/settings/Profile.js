/**
 * Profile Settings Tab Page (`vuiapp.pages.settings.Profile` inside `Part: app.SettingsView`).
 */
ville.Class.define("vuiapp.pages.settings.Profile", {
  extend: ville.ui.tabview.Page,
  include: [vuiapp.pages.MPage],

  construct() {
    const pageName = "Profile settings";
    this.base(arguments, "Profile");

    this.setPageName(pageName);
    this.setComponentName("settings.Profile");
    this.setPageUrl("/settings/profile");

    const routing = ville.core.Init.getApplication().getRouting();
    const authUser = routing.getCurrentPage()?.props?.auth?.user || {
      name: "",
      email: ""
    };

    const formStack = new ville.ui.core.Box("div");
    formStack.addClass("vui-settings-form");

    const heading = new ville.ui.typography.Title("Profile information", 3);
    heading.setStyles({ fontSize: "1rem", fontWeight: "600", margin: "0" });
    const sub = new ville.ui.typography.Text("Update your name and email address");
    sub.setStyles({ color: "var(--vui-text-secondary)", fontSize: "0.875rem", margin: "0" });

    const nameGroup = new ville.ui.core.Box("div");
    nameGroup.addClass("vui-field-group");
    const nameField = new ville.ui.form.TextField(authUser.name || "");
    nameField.setPlaceholder("Full name");
    nameGroup.add(new ville.ui.basic.Label("Name"), nameField);

    const emailGroup = new ville.ui.core.Box("div");
    emailGroup.addClass("vui-field-group");
    const emailField = new ville.ui.form.TextField(authUser.email || "");
    emailField.setPlaceholder("Email address");
    emailGroup.add(new ville.ui.basic.Label("Email address"), emailField);

    const actionsRow = new ville.ui.layout.HGroup();
    actionsRow.setGap("sm");
    const saveBtn = new ville.ui.form.Button("Save").set({ variant: "filled" });
    saveBtn.addListener(
      "execute",
      () => {
        routing.getRouter().visit("/settings/profile", {
          method: "patch",
          data: {
            name: nameField.getValue(),
            email: emailField.getValue()
          }
        });
      },
      this
    );
    actionsRow.add(saveBtn);

    formStack.add(heading, sub, nameGroup, emailGroup, actionsRow);
    this.add(formStack);
  }
});
