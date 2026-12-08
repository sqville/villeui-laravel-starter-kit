/**
 * Register Page (`Part: auth.Register`).
 */
ville.Class.define("vuiapp.pages.auth.Register", {
  extend: ville.ui.core.Box,
  include: [vuiapp.pages.MPage],

  construct() {
    this.base(arguments, "section");
    this.addClass("vui-auth-view");

    this.setComponentName("auth.Register");
    this.setPageName("Register");
    this.setPageUrl("/register");

    this.addListener("appear", () => {
      if (typeof document !== "undefined") {
        document.title = "Register - Laravel";
      }
    });

    const routing = ville.core.Init.getApplication().getRouting();

    const logoAnchor = new vuiapp.components.LogoAnchor("/");
    logoAnchor.set({ width: 36, height: 36 });
    logoAnchor.addListener(
      "click",
      (e) => {
        if (e && typeof e.preventDefault === "function") e.preventDefault();
        ville.core.Init.getApplication().LoadStackPart("Welcome", this);
      },
      this
    );

    const headingBox = new ville.ui.core.Box("div");
    headingBox.addClass("vui-auth-header");
    const headingTitle = new ville.ui.typography.Title("Create an account", 2);
    headingTitle.setStyles({ margin: "0" });
    const headingSub = new ville.ui.typography.Text(
      "Enter your details below to create your account"
    );
    headingSub.setStyles({
      color: "var(--vui-text-secondary)",
      fontSize: "0.875rem",
      margin: "0"
    });
    headingBox.add(logoAnchor, headingTitle, headingSub);

    const statusMsg = new ville.ui.typography.Text("");
    statusMsg.setStyle("color", "#dc2626");
    statusMsg.setStyle("font-size", "0.875rem");
    statusMsg.setStyle("text-align", "center");
    statusMsg.exclude();

    const nameGroup = new ville.ui.core.Box("div");
    nameGroup.addClass("vui-field-group");
    const nameField = new ville.ui.form.TextField();
    nameField.setPlaceholder("Full name");
    nameField.set({ required: true });
    nameField.setStyles({ width: "100%" });
    nameGroup.add(new ville.ui.basic.Label("Name"), nameField);

    const emailGroup = new ville.ui.core.Box("div");
    emailGroup.addClass("vui-field-group");
    const emailField = new ville.ui.form.TextField();
    emailField.setPlaceholder("email@example.com");
    emailField.set({ required: true });
    emailField.setStyles({ width: "100%" });
    emailField.getContentElement().setAttribute("type", "email");
    emailGroup.add(new ville.ui.basic.Label("Email address"), emailField);

    const passwordFieldGroup = new ville.ui.core.Box("div");
    passwordFieldGroup.addClass("vui-field-group");
    const passwordField = new ville.ui.form.PasswordField();
    passwordField.setPlaceholder("Password");
    passwordField.set({ required: true });
    passwordField.getContentElement().setAttribute("autocomplete", "new-password");
    const passwordGroup = new ville.ui.form.InputGroup(passwordField, {
      variant: "primary",
      showPasswordToggle: true
    });
    passwordFieldGroup.add(new ville.ui.basic.Label("Password"), passwordGroup);

    const confirmFieldGroup = new ville.ui.core.Box("div");
    confirmFieldGroup.addClass("vui-field-group");
    const confirmField = new ville.ui.form.PasswordField();
    confirmField.setPlaceholder("Confirm password");
    confirmField.set({ required: true });
    confirmField.getContentElement().setAttribute("autocomplete", "new-password");
    const confirmGroup = new ville.ui.form.InputGroup(confirmField, {
      variant: "primary",
      showPasswordToggle: true
    });
    confirmFieldGroup.add(new ville.ui.basic.Label("Confirm password"), confirmGroup);

    const createBtn = new ville.ui.form.Button("Create account").set({
      variant: "filled"
    });
    createBtn.addClass("vui-full-btn");
    createBtn.addListener(
      "execute",
      () => {
        statusMsg.exclude();
        routing.getRouter().visit("/register", {
          method: "post",
          data: {
            name: nameField.getValue(),
            email: emailField.getValue(),
            password: passwordField.getValue(),
            password_confirmation: confirmField.getValue()
          },
          onSuccess: (nextPage) => {
            if (nextPage?.props?.auth?.user) {
              const app = ville.core.Init.getApplication();
              routing.setCurrentPage(nextPage);
              app.initAppShell();
            } else {
              window.location.href = "/dashboard";
            }
          },
          onError: (errors) => {
            const firstErr =
              (errors && typeof errors === "object" ? Object.values(errors)[0] : null) ||
              "Unable to create account. Please check your details.";
            statusMsg.setText(String(firstErr));
            statusMsg.show();
          }
        });
      },
      this
    );

    const footerRow = new ville.ui.core.Box("div");
    footerRow.addClass("vui-auth-footer");
    footerRow.add(new ville.ui.basic.Label("Already have an account?"));
    const loginAnchor = new ville.ui.navigation.Anchor("Log in");
    loginAnchor.setHref("/login");
    loginAnchor.addListener(
      "click",
      (e) => {
        if (e && typeof e.preventDefault === "function") e.preventDefault();
        ville.core.Init.getApplication().LoadStackPart("auth.Login", this);
      },
      this
    );
    footerRow.add(loginAnchor);

    const card = new ville.ui.core.Paper();
    card.addClass("vui-auth-card");
    card.add(
      headingBox,
      statusMsg,
      nameGroup,
      emailGroup,
      passwordFieldGroup,
      confirmFieldGroup,
      createBtn,
      footerRow
    );

    this.add(card);
  }
});
