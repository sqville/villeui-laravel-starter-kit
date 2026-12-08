/**
 * Two-Factor Authentication Settings Tab Page (`vuiapp.pages.settings.TwoFactor`
 * inside `Part: app.SettingsView`).
 *
 * Mirrors Laravel 13's Fortify-backed 2FA workflow and WTM Demo's Ville UI controls:
 *  - Status badge (`Disabled` / `Enabled`)
 *  - `Enable 2FA` button -> `POST /user/two-factor-authentication`, fetches real QR SVG
 *    and setup key, opens a `ville.ui.overlay.Modal` with 6-digit `ville.ui.form.PinInput`
 *    to confirm via `POST /user/confirmed-two-factor-authentication`
 *  - Recovery codes viewer + regeneration (`GET`/`POST /user/two-factor-recovery-codes`)
 *  - `Disable 2FA` button (`DELETE /user/two-factor-authentication`)
 */
ville.Class.define("vuiapp.pages.settings.TwoFactor", {
  extend: ville.ui.tabview.Page,
  include: [vuiapp.pages.MPage],

  construct() {
    const pageName = "Two-Factor Authentication";
    this.base(arguments, "Two-Factor Auth");

    this.setPageName(pageName);
    this.setComponentName("settings.TwoFactor");
    this.setPageUrl("/settings/two-factor");

    const routing = ville.core.Init.getApplication().getRouting();
    const initialProps = routing?.getCurrentPage?.()?.props || {};
    this.__twoFactorEnabled = Boolean(initialProps.twoFactorEnabled);
    this.__requiresConfirmation =
      initialProps.requiresConfirmation !== undefined
        ? Boolean(initialProps.requiresConfirmation)
        : true;
    this.__recoveryCodesVisible = false;

    const stack = new ville.ui.core.Box("div");
    stack.addClass("vui-settings-form");

    const titleRow = new ville.ui.layout.HGroup();
    titleRow.setGap("sm");
    titleRow.setStyles({ alignItems: "center" });

    const heading = new ville.ui.typography.Title("Two-Factor Authentication", 3);
    heading.setStyles({ fontSize: "1rem", fontWeight: "600", margin: "0" });

    this.__statusBadge = new ville.ui.basic.Label("Disabled");
    this.__statusBadge.addClass("vui-badge");

    titleRow.add(heading, this.__statusBadge);

    const sub = new ville.ui.typography.Text(
      "Manage your two-factor authentication settings"
    );
    sub.setStyles({
      color: "var(--vui-text-secondary)",
      fontSize: "0.875rem",
      margin: "0"
    });

    this.__descText = new ville.ui.typography.Text(
      "When you enable two-factor authentication, you will be prompted for a secure pin during login. This pin can be retrieved from a TOTP-supported application on your phone."
    );
    this.__descText.setStyles({
      color: "var(--vui-text-secondary)",
      fontSize: "0.84rem",
      lineHeight: "1.5",
      margin: "0"
    });

    const btnRow = new ville.ui.layout.HGroup();
    btnRow.setGap("sm");
    btnRow.setStyles({ alignItems: "center", flexWrap: "wrap" });

    this.__btnEnable = new ville.ui.form.Button("Enable 2FA").set({
      variant: "filled"
    });
    this.__btnEnable.setSize("sm");

    this.__btnViewCodes = new ville.ui.form.Button("View Recovery Codes").set({
      variant: "outline"
    });
    this.__btnViewCodes.setSize("sm");

    this.__btnDisable = new ville.ui.form.Button("Disable 2FA").set({
      variant: "outline"
    });
    this.__btnDisable.setSize("sm");

    btnRow.add(this.__btnEnable, this.__btnViewCodes, this.__btnDisable);

    // Recovery codes collapsible panel
    this.__codesPanel = new ville.ui.core.Box("div");
    this.__codesPanel.addClass("vui-tfa-codes-box");
    this.__codesPanel.exclude();

    const codesHeader = new ville.ui.layout.HGroup();
    codesHeader.setJustify("space-between");
    codesHeader.setStyles({ alignItems: "center", width: "100%" });
    const codesTitle = new ville.ui.basic.Label("2FA Recovery Codes");
    codesTitle.setStyles({ fontSize: "0.85rem", fontWeight: "600" });
    const btnRegen = new ville.ui.form.Button("Regenerate Codes").set({
      variant: "subtle"
    });
    btnRegen.setSize("xs");
    codesHeader.add(codesTitle, btnRegen);

    this.__codesList = new ville.ui.core.Box("div");
    this.__codesList.setStyles({
      display: "grid",
      gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
      gap: "0.35rem 1rem",
      fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
      fontSize: "0.82rem"
    });

    this.__codesPanel.add(codesHeader, this.__codesList);

    this._createSetupModal();

    this.__btnEnable.addListener("execute", () => this._startEnableFlow(), this);
    this.__btnDisable.addListener("execute", () => this._disableTwoFactor(), this);
    this.__btnViewCodes.addListener("execute", () => this._toggleRecoveryCodes(), this);
    btnRegen.addListener("execute", () => this._regenerateRecoveryCodes(), this);

    this._syncUi();

    stack.add(titleRow, sub, this.__descText, btnRow, this.__codesPanel);
    this.add(stack);
  },

  members: {
    __twoFactorEnabled: false,
    __requiresConfirmation: true,
    __recoveryCodesVisible: false,
    __statusBadge: null,
    __descText: null,
    __btnEnable: null,
    __btnViewCodes: null,
    __btnDisable: null,
    __codesPanel: null,
    __codesList: null,
    __setupModal: null,
    __qrContainer: null,
    __secretLabel: null,
    __pinInput: null,
    __modalError: null,

    _csrfToken() {
      if (typeof document === "undefined") return "";
      const meta = document.querySelector('meta[name="csrf-token"]');
      return meta ? meta.getAttribute("content") || "" : "";
    },

    async _fetchJson(url, method = "GET", body = null) {
      const headers = {
        Accept: "application/json",
        "X-Requested-With": "XMLHttpRequest",
        "X-CSRF-TOKEN": this._csrfToken()
      };
      const opts = { method, headers, credentials: "same-origin" };
      if (body !== null) {
        headers["Content-Type"] = "application/json";
        opts.body = JSON.stringify(body);
      }
      const res = await fetch(url, opts);
      let data = null;
      try {
        data = await res.json();
      } catch (_) {}
      return { ok: res.ok, status: res.status, data };
    },

    syncFromProps(props) {
      if (!props) return;
      if (props.twoFactorEnabled !== undefined) {
        this.__twoFactorEnabled = Boolean(props.twoFactorEnabled);
      }
      if (props.requiresConfirmation !== undefined) {
        this.__requiresConfirmation = Boolean(props.requiresConfirmation);
      }
      this._syncUi();
    },

    _syncUi() {
      if (this.__twoFactorEnabled) {
        this.__statusBadge.setValue("Enabled");
        this.__statusBadge.removeClass("vui-badge--disabled");
        this.__statusBadge.addClass("vui-badge--enabled");
        this.__btnEnable.exclude();
        this.__btnViewCodes.show();
        this.__btnDisable.show();
      } else {
        this.__statusBadge.setValue("Disabled");
        this.__statusBadge.removeClass("vui-badge--enabled");
        this.__statusBadge.addClass("vui-badge--disabled");
        this.__btnEnable.show();
        this.__btnViewCodes.exclude();
        this.__btnDisable.exclude();
        this.__recoveryCodesVisible = false;
        this.__codesPanel.exclude();
      }
    },

    _createSetupModal() {
      this.__setupModal = new ville.ui.overlay.Modal(
        "Enable Two-Factor Authentication"
      );
      this.__setupModal.setSize("md");

      const body = new ville.ui.core.Box("div");
      body.addClass("vui-tfa-modal-stack");

      const intro = new ville.ui.typography.Text(
        "Scan the QR code below with your authenticator app or enter the setup key manually, then enter the 6-digit code to finish enabling 2FA."
      );
      intro.setStyles({
        fontSize: "0.84rem",
        color: "var(--vui-text-secondary)",
        lineHeight: "1.5",
        margin: "0"
      });

      this.__qrContainer = new ville.ui.core.Box("div");
      this.__qrContainer.addClass("vui-tfa-qr-box");

      const secretBox = new ville.ui.core.Box("div");
      secretBox.addClass("vui-tfa-secret-box");
      const secretHeading = new ville.ui.basic.Label("Setup Key");
      secretHeading.setStyles({
        fontSize: "0.75rem",
        color: "var(--vui-text-secondary)"
      });
      this.__secretLabel = new ville.ui.basic.Label("Loading...");
      this.__secretLabel.setStyles({
        fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
        fontSize: "0.85rem",
        fontWeight: "600",
        color: "var(--vui-accent-text)"
      });
      secretBox.add(secretHeading, this.__secretLabel);

      const pinGroup = new ville.ui.core.Box("div");
      pinGroup.addClass("vui-tfa-pin-group");
      const pinLbl = new ville.ui.basic.Label("6-Digit Verification Code");
      pinLbl.setStyles({ fontSize: "0.84rem", fontWeight: "500" });

      this.__pinInput = new ville.ui.form.PinInput(6, {
        type: "number",
        placeholder: "·"
      });

      this.__modalError = new ville.ui.typography.Text("", "small");
      this.__modalError.setStyles({
        color: "#dc2626",
        fontSize: "0.82rem",
        margin: "0"
      });
      this.__modalError.exclude();

      pinGroup.add(pinLbl, this.__pinInput, this.__modalError);

      const btnRow = new ville.ui.layout.HGroup();
      btnRow.setJustify("flex-end");
      btnRow.setGap("sm");
      btnRow.setStyles({ width: "100%" });

      const btnCancel = new ville.ui.form.Button("Cancel").set({
        variant: "outline"
      });
      btnCancel.setSize("sm");
      btnCancel.addListener("execute", () => this.__setupModal.close("cancel"));

      const btnConfirm = new ville.ui.form.Button("Confirm").set({
        variant: "filled"
      });
      btnConfirm.setSize("sm");
      btnConfirm.addListener("execute", () => this._confirmTwoFactor(), this);

      btnRow.add(btnCancel, btnConfirm);
      body.add(intro, this.__qrContainer, secretBox, pinGroup, btnRow);
      this.__setupModal.add(body);
    },

    async _startEnableFlow() {
      const enableRes = await this._fetchJson("/user/two-factor-authentication", "POST");
      if (enableRes.status === 423) {
        window.location.href = "/user/confirm-password";
        return;
      }
      if (!enableRes.ok) {
        ville.ui.overlay.Notification.show({
          title: "Unable to enable 2FA",
          message: "Please confirm your password and try again.",
          variant: "danger"
        });
        return;
      }

      const [qrRes, keyRes] = await Promise.all([
        this._fetchJson("/user/two-factor-qr-code", "GET"),
        this._fetchJson("/user/two-factor-secret-key", "GET")
      ]);

      if (qrRes.ok && qrRes.data && qrRes.data.svg) {
        this.__qrContainer.getContentElement().setHtml(qrRes.data.svg);
      }
      if (keyRes.ok && keyRes.data && keyRes.data.secretKey) {
        this.__secretLabel.setValue(keyRes.data.secretKey);
      }

      if (!this.__requiresConfirmation) {
        this.__twoFactorEnabled = true;
        this._syncUi();
        return;
      }

      this.__pinInput.setValue("");
      this.__modalError.exclude();
      this.__setupModal.open();
      queueMicrotask(() => this.__pinInput.focus());
    },

    async _confirmTwoFactor() {
      const code = (this.__pinInput.getValue() || "").trim();
      if (code.length < 6) {
        this.__modalError.setText("Please enter all 6 digits from your authenticator app.");
        this.__modalError.show();
        return;
      }
      this.__modalError.exclude();
      const res = await this._fetchJson(
        "/user/confirmed-two-factor-authentication",
        "POST",
        { code }
      );
      if (res.status === 423) {
        window.location.href = "/user/confirm-password";
        return;
      }
      if (!res.ok) {
        const msg =
          (res.data && res.data.errors && res.data.errors.code && res.data.errors.code[0]) ||
          (res.data && res.data.message) ||
          "The provided two-factor authentication code was invalid.";
        this.__modalError.setText(String(msg));
        this.__modalError.show();
        return;
      }
      this.__twoFactorEnabled = true;
      this._syncUi();
      this.__setupModal.close("confirmed");
      ville.ui.overlay.Notification.show({
        title: "Two-Factor Authentication Enabled",
        message: "Two-factor authentication is now active for your account.",
        variant: "success"
      });
    },

    async _disableTwoFactor() {
      const res = await this._fetchJson("/user/two-factor-authentication", "DELETE");
      if (res.status === 423) {
        window.location.href = "/user/confirm-password";
        return;
      }
      if (res.ok) {
        this.__twoFactorEnabled = false;
        this._syncUi();
        ville.ui.overlay.Notification.show({
          title: "Two-Factor Authentication Disabled",
          message: "Two-factor authentication has been turned off.",
          variant: "info"
        });
      }
    },

    async _toggleRecoveryCodes() {
      if (this.__recoveryCodesVisible) {
        this.__recoveryCodesVisible = false;
        this.__codesPanel.exclude();
        this.__btnViewCodes.setLabel("View Recovery Codes");
        return;
      }
      const res = await this._fetchJson("/user/two-factor-recovery-codes", "GET");
      if (res.status === 423) {
        window.location.href = "/user/confirm-password";
        return;
      }
      if (res.ok && Array.isArray(res.data)) {
        this._renderCodes(res.data);
        this.__recoveryCodesVisible = true;
        this.__codesPanel.show();
        this.__btnViewCodes.setLabel("Hide Recovery Codes");
      }
    },

    async _regenerateRecoveryCodes() {
      const res = await this._fetchJson("/user/two-factor-recovery-codes", "POST");
      if (res.status === 423) {
        window.location.href = "/user/confirm-password";
        return;
      }
      if (res.ok) {
        const listRes = await this._fetchJson("/user/two-factor-recovery-codes", "GET");
        if (listRes.ok && Array.isArray(listRes.data)) {
          this._renderCodes(listRes.data);
        }
      }
    },

    _renderCodes(codes) {
      const esc = (s) =>
        String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      this.__codesList
        .getContentElement()
        .setHtml(codes.map((c) => `<span>${esc(c)}</span>`).join(""));
    }
  }
});
