/**
 * Login Page (`Part: auth.Login`).
 */
ville.Class.define("vuiapp.pages.auth.Login", {
  extend: ville.ui.core.Box,
  include: [vuiapp.pages.MPage],

  construct() {
    this.base(arguments, "section");
    this.addClass("vui-auth-view");

    this.setComponentName("auth.Login");
    this.setPageName("Log in");
    this.setPageUrl("/login");

    this.addListener("appear", () => {
      if (typeof document !== "undefined") {
        document.title = "Log in - Laravel";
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
    const headingTitle = new ville.ui.typography.Title("Log in to your account", 2);
    headingTitle.setStyles({ margin: "0" });
    const headingSub = new ville.ui.typography.Text(
      "Enter your email and password below to log in"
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

    // Declarative Form + FormController
    const form = new ville.ui.form.Form();

    const emailField = new ville.ui.form.TextField();
    emailField.set({ required: true });
    emailField.setStyles({ width: "100%" });
    emailField.setPlaceholder("email@example.com");
    emailField.getContentElement().setAttribute("type", "email");
    emailField.getContentElement().setAttribute("autocomplete", "email");
    form.add(emailField, "Email address", null, "email", null, {
      complexity: "email"
    });

    const passwordField = new ville.ui.form.PasswordField();
    passwordField.set({ required: true });
    passwordField.setPlaceholder("Password");
    passwordField.getContentElement().setAttribute("autocomplete", "current-password");
    const passwordGroup = new ville.ui.form.InputGroup(passwordField, {
      variant: "primary",
      showPasswordToggle: true
    });
    form.add(passwordGroup, "Password", null, "password", null, {
      complexity: "password"
    });

    const rememberMe = new ville.ui.form.CheckBox("Remember me");
    form.add(rememberMe, "Remember me", null, "remember", null, {
      complexity: "checkbox"
    });

    const loginButton = new ville.ui.form.Button("Log in").set({
      variant: "filled"
    });
    form.addButton(loginButton);

    const loginFormRenderer = new vuiapp.components.form.renderer.LoginForm(
      form,
      this
    );
    const formController = new ville.data.controller.Form(null, form);
    formController.createModel();

    let isSubmitting = false;
    const submitLogin = () => {
      if (isSubmitting) return;
      statusMsg.exclude();
      if (form.validate()) {
        isSubmitting = true;
        const model = formController.getModel();
        const payload = {
          email: emailField.getValue() || (model.getEmail ? model.getEmail() : ""),
          password:
            passwordField.getValue() || (model.getPassword ? model.getPassword() : ""),
          remember: Boolean(
            rememberMe.getValue() || (model.getRemember ? model.getRemember() : false)
          )
        };
        routing.getRouter().visit("/login", {
          method: "post",
          data: payload,
          replace: false,
          onSuccess: (nextPage) => {
            isSubmitting = false;
            if (nextPage?.props?.auth?.user) {
              const app = ville.core.Init.getApplication();
              routing.setCurrentPage(nextPage);
              app.initAppShell();
            } else {
              window.location.href = "/dashboard";
            }
          },
          onError: (errors) => {
            isSubmitting = false;
            const firstErr =
              (errors && (errors.email || errors.password || errors.message)) ||
              (errors && typeof errors === "object" ? Object.values(errors)[0] : null) ||
              "Unable to sign in. Please check your credentials.";
            statusMsg.setText(String(firstErr));
            statusMsg.show();
          }
        });
      }
    };

    loginButton.addListener("execute", submitLogin, this);
    loginFormRenderer.getContentElement().addListener(
      "submit",
      (e) => {
        if (e && typeof e.preventDefault === "function") e.preventDefault();
        submitLogin();
      },
      this
    );

    const noAcctRow = new ville.ui.core.Box("div");
    noAcctRow.addClass("vui-auth-footer");
    noAcctRow.add(new ville.ui.basic.Label("Don't have an account?"));
    const signUpAnchor = new ville.ui.navigation.Anchor("Sign up");
    signUpAnchor.setHref("/register");
    signUpAnchor.addListener(
      "click",
      (e) => {
        if (e && typeof e.preventDefault === "function") e.preventDefault();
        ville.core.Init.getApplication().LoadStackPart("auth.Register", this);
      },
      this
    );
    noAcctRow.add(signUpAnchor);

    const internalStack = new ville.ui.core.Paper();
    internalStack.addClass("vui-auth-card");
    internalStack.add(headingBox, statusMsg, loginFormRenderer, noAcctRow);

    this.add(internalStack);
  }
});
