/**
 * Forgot Password Page (`Part: auth.ForgotPassword`).
 */
ville.Class.define("vuiapp.pages.auth.ForgotPassword", {
  extend: ville.ui.core.Box,
  include: [vuiapp.pages.MPage],

  construct() {
    this.base(arguments, "section");
    this.addClass("vui-auth-view");

    this.setComponentName("auth.ForgotPassword");
    this.setPageName("Forgot password");
    this.setPageUrl("/forgot-password");

    this.addListener("appear", () => {
      if (typeof document !== "undefined") {
        document.title = "Forgot password - Laravel";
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
    const heading = new ville.ui.typography.Title("Forgot password", 2);
    heading.setStyles({ margin: "0" });
    const subtext = new ville.ui.typography.Text(
      "Enter your email to receive a password reset link"
    );
    subtext.setStyles({
      color: "var(--vui-text-secondary)",
      fontSize: "0.875rem",
      margin: "0"
    });
    headingBox.add(logoAnchor, heading, subtext);

    const statusMsg = new ville.ui.typography.Text("");
    statusMsg.setStyle("font-size", "0.875rem");
    statusMsg.setStyle("text-align", "center");
    statusMsg.exclude();

    const emailGroup = new ville.ui.core.Box("div");
    emailGroup.addClass("vui-field-group");
    const emailField = new ville.ui.form.TextField();
    emailField.setPlaceholder("email@example.com");
    emailField.set({ required: true });
    emailField.setStyles({ width: "100%" });
    emailField.getContentElement().setAttribute("type", "email");
    emailGroup.add(new ville.ui.basic.Label("Email address"), emailField);

    const sendBtn = new ville.ui.form.Button("Email password reset link").set({
      variant: "filled"
    });
    sendBtn.addClass("vui-full-btn");
    sendBtn.addListener(
      "execute",
      () => {
        statusMsg.exclude();
        routing.getRouter().visit("/forgot-password", {
          method: "post",
          data: { email: emailField.getValue() },
          onSuccess: (nextPage) => {
            statusMsg.setStyle("color", "#16a34a");
            statusMsg.setText(
              (nextPage && nextPage.props && nextPage.props.status) ||
                "A reset link will be sent if the account exists."
            );
            statusMsg.show();
          },
          onError: (errors) => {
            const firstErr =
              (errors && typeof errors === "object" ? Object.values(errors)[0] : null) ||
              "Unable to send password reset link.";
            statusMsg.setStyle("color", "#dc2626");
            statusMsg.setText(String(firstErr));
            statusMsg.show();
          }
        });
      },
      this
    );

    const footerRow = new ville.ui.core.Box("div");
    footerRow.addClass("vui-auth-footer");
    footerRow.add(new ville.ui.basic.Label("Or, return to"));
    const backAnchor = new ville.ui.navigation.Anchor("log in");
    backAnchor.setHref("/login");
    backAnchor.addListener(
      "click",
      (e) => {
        if (e && typeof e.preventDefault === "function") e.preventDefault();
        ville.core.Init.getApplication().LoadStackPart("auth.Login", this);
      },
      this
    );
    footerRow.add(backAnchor);

    const card = new ville.ui.core.Paper();
    card.addClass("vui-auth-card");
    card.add(headingBox, statusMsg, emailGroup, sendBtn, footerRow);

    this.add(card);
  }
});
