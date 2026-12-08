/**
 * Password Settings Tab Page (`vuiapp.pages.settings.Password` inside `Part: app.SettingsView`).
 */
ville.Class.define("vuiapp.pages.settings.Password", {
  extend: ville.ui.tabview.Page,
  include: [vuiapp.pages.MPage],

  construct() {
    const pageName = "Password settings";
    this.base(arguments, "Password");

    this.setPageName(pageName);
    this.setComponentName("settings.Password");
    this.setPageUrl("/settings/password");

    const routing = ville.core.Init.getApplication().getRouting();

    const formStack = new ville.ui.core.Box("div");
    formStack.addClass("vui-settings-form");

    const heading = new ville.ui.typography.Title("Update password", 3);
    heading.setStyles({ fontSize: "1rem", fontWeight: "600", margin: "0" });
    const sub = new ville.ui.typography.Text(
      "Ensure your account is using a long, random password to stay secure"
    );
    sub.setStyles({ color: "var(--vui-text-secondary)", fontSize: "0.875rem", margin: "0" });

    const curGroup = new ville.ui.core.Box("div");
    curGroup.addClass("vui-field-group");
    const currentPassword = new ville.ui.form.PasswordField();
    currentPassword.setPlaceholder("Current password");
    currentPassword.getContentElement().setAttribute("autocomplete", "current-password");
    const curInputGroup = new ville.ui.form.InputGroup(currentPassword, {
      variant: "primary",
      showPasswordToggle: true
    });
    curGroup.add(new ville.ui.basic.Label("Current password"), curInputGroup);

    const newGroup = new ville.ui.core.Box("div");
    newGroup.addClass("vui-field-group");
    const newPassword = new ville.ui.form.PasswordField();
    newPassword.setPlaceholder("New password");
    newPassword.getContentElement().setAttribute("autocomplete", "new-password");
    const newInputGroup = new ville.ui.form.InputGroup(newPassword, {
      variant: "primary",
      showPasswordToggle: true
    });
    newGroup.add(new ville.ui.basic.Label("New password"), newInputGroup);

    const confirmGroup = new ville.ui.core.Box("div");
    confirmGroup.addClass("vui-field-group");
    const confirmPassword = new ville.ui.form.PasswordField();
    confirmPassword.setPlaceholder("Confirm password");
    confirmPassword.getContentElement().setAttribute("autocomplete", "new-password");
    const confirmInputGroup = new ville.ui.form.InputGroup(confirmPassword, {
      variant: "primary",
      showPasswordToggle: true
    });
    confirmGroup.add(new ville.ui.basic.Label("Confirm password"), confirmInputGroup);

    const actionsRow = new ville.ui.layout.HGroup();
    actionsRow.setGap("sm");
    const saveBtn = new ville.ui.form.Button("Save password").set({
      variant: "filled"
    });
    saveBtn.addListener(
      "execute",
      () => {
        routing.getRouter().visit("/settings/password", {
          method: "put",
          data: {
            current_password: currentPassword.getValue(),
            password: newPassword.getValue(),
            password_confirmation: confirmPassword.getValue()
          }
        });
      },
      this
    );
    actionsRow.add(saveBtn);

    formStack.add(heading, sub, curGroup, newGroup, confirmGroup, actionsRow);
    this.add(formStack);
  }
});
