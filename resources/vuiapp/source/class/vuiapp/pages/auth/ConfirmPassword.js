/**
 * Confirm Password Page (`Part: auth.ConfirmPassword`).
 *
 * Full-window password confirmation gate triggered by Laravel's `RequirePassword`
 * middleware before accessing sensitive areas like Two-Factor Authentication.
 */
ville.Class.define("vuiapp.pages.auth.ConfirmPassword", {
  extend: ville.ui.core.Box,
  include: [vuiapp.pages.MPage],

  construct() {
    this.base(arguments, "section");
    this.addClass("vui-auth-view");

    const pageName = "Confirm password";
    this.setPageName(pageName);
    this.setComponentName("auth.ConfirmPassword");
    this.setPageUrl("/user/confirm-password");

    this.addListener("appear", () => {
      if (typeof document !== "undefined") {
        document.title = `${pageName} - Laravel`;
      }
    });

    const routing = ville.core.Init.getApplication().getRouting();

    const logoAnchor = new vuiapp.components.LogoAnchor("/dashboard");
    logoAnchor.set({ width: 36, height: 36 });
    logoAnchor.addListener("click", (e) => {
      if (e && typeof e.preventDefault === "function") e.preventDefault();
      window.location.href = "/dashboard";
    });

    const headingBox = new ville.ui.core.Box("div");
    headingBox.addClass("vui-auth-header");
    const heading = new ville.ui.typography.Title("Confirm your password", 2);
    heading.setStyles({ margin: "0" });
    const subtext = new ville.ui.typography.Text(
      "This is a secure area of the application. Please confirm your password before continuing."
    );
    subtext.setStyles({
      color: "var(--vui-text-secondary)",
      fontSize: "0.875rem",
      margin: "0"
    });
    headingBox.add(logoAnchor, heading, subtext);

    const statusMsg = new ville.ui.typography.Text("");
    statusMsg.setStyle("color", "#dc2626");
    statusMsg.setStyle("font-size", "0.875rem");
    statusMsg.setStyle("text-align", "center");
    statusMsg.exclude();

    const pwGroup = new ville.ui.core.Box("div");
    pwGroup.addClass("vui-field-group");
    const passwordField = new ville.ui.form.PasswordField();
    passwordField.setPlaceholder("Password");
    passwordField.set({ required: true });
    passwordField.getContentElement().setAttribute("autocomplete", "current-password");
    const passwordInputGroup = new ville.ui.form.InputGroup(passwordField, {
      variant: "primary",
      showPasswordToggle: true
    });
    pwGroup.add(new ville.ui.basic.Label("Password"), passwordInputGroup);

    const confirmBtn = new ville.ui.form.Button("Confirm password").set({
      variant: "filled"
    });
    confirmBtn.addClass("vui-full-btn");

    let isSubmitting = false;
    const submitConfirm = () => {
      if (isSubmitting) return;
      statusMsg.exclude();
      const pw = passwordField.getValue() || "";
      if (!pw) {
        statusMsg.setText("Please enter your password.");
        statusMsg.show();
        return;
      }
      isSubmitting = true;
      routing.getRouter().visit("/user/confirm-password", {
        method: "post",
        data: { password: pw },
        onSuccess: (nextPage) => {
          isSubmitting = false;
          passwordField.setValue("");
          if (nextPage && nextPage.component) {
            const app = ville.core.Init.getApplication();
            routing.setCurrentPage(nextPage);
            app.initAppShell();
          } else {
            window.location.href = "/settings/two-factor";
          }
        },
        onError: (errors) => {
          isSubmitting = false;
          const firstErr =
            (errors && (errors.password || errors.message)) ||
            (errors && typeof errors === "object" ? Object.values(errors)[0] : null) ||
            "The provided password does not match our records.";
          statusMsg.setText(String(firstErr));
          statusMsg.show();
        }
      });
    };

    confirmBtn.addListener("execute", submitConfirm, this);

    const formEl = new ville.ui.core.Box("form");
    formEl.setStyles({ display: "flex", flexDirection: "column", gap: "16px", width: "100%" });
    formEl.getContentElement().addListener("submit", (e) => {
      if (e && typeof e.preventDefault === "function") e.preventDefault();
      submitConfirm();
    });
    formEl.add(pwGroup, confirmBtn);

    const footerRow = new ville.ui.core.Box("div");
    footerRow.addClass("vui-auth-footer");
    const cancelLink = new ville.ui.navigation.Anchor("Back to settings");
    cancelLink.setHref("/settings/profile");
    cancelLink.addListener("click", (e) => {
      if (e && typeof e.preventDefault === "function") e.preventDefault();
      window.location.href = "/settings/profile";
    });
    footerRow.add(cancelLink);

    const card = new ville.ui.core.Paper();
    card.addClass("vui-auth-card");
    card.add(headingBox, statusMsg, formEl, footerRow);

    this.add(card);
  }
});
