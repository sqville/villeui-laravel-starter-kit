/**
 * Login & Auth Form Renderer (`vuiapp.components.form.renderer.LoginForm`).
 *
 * Renders a semantic `<form>` container using pure Path B Ville UI vessels (`VStack`, `HGroup`, `Label`, `Anchor`).
 */
ville.Class.define("vuiapp.components.form.renderer.LoginForm", {
  extend: ville.ui.form.renderer.Abstract,

  construct(form, callingPage) {
    this.__callingPage = callingPage || null;
    this.base(arguments, form);
  },

  members: {
    __callingPage: null,
    _itemsStack: null,

    _createContentElement() {
      return new ville.html.Element("form");
    },

    addItems(items, names, title, customize) {
      const itemsContainer = new ville.ui.layout.VStack();
      itemsContainer.setGap("md");
      itemsContainer.setStyles({ width: "100%" });

      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const name = names[i];
        const opts = (customize && customize[i]) || {};
        const fieldGroup = new ville.ui.layout.VStack();
        fieldGroup.setGap("xs");
        fieldGroup.setStyles({ width: "100%" });

        if (opts.complexity === "password") {
          const labelRow = new ville.ui.layout.HGroup();
          labelRow.setJustify("space-between");
          labelRow.setStyles({ alignItems: "center", width: "100%" });
          if (name) {
            const lbl = this._createLabel(name, item);
            labelRow.add(lbl);
          }
          const forgotLink = new ville.ui.navigation.Anchor("Forgot your password?");
          forgotLink.setSize("xs");
          forgotLink.setHref("/forgot-password");
          forgotLink.addListener(
            "click",
            (e) => {
              if (e && typeof e.preventDefault === "function") e.preventDefault();
              ville.core.Init.getApplication().LoadStackPart(
                "auth.ForgotPassword",
                this.__callingPage
              );
            },
            this
          );
          labelRow.add(forgotLink);
          fieldGroup.add(labelRow);
          fieldGroup.add(item);
        } else if (opts.complexity === "checkbox") {
          fieldGroup.add(item);
        } else {
          if (name) {
            const lbl = this._createLabel(name, item);
            fieldGroup.add(lbl);
          }
          fieldGroup.add(item);
        }

        itemsContainer.add(fieldGroup);
      }

      this._add(itemsContainer);
      this._itemsStack = itemsContainer;
    },

    addButton(button) {
      if (!this._itemsStack) {
        this._itemsStack = new ville.ui.layout.VStack();
        this._itemsStack.setStyles({ width: "100%" });
        this._add(this._itemsStack);
      }
      button.addClass("vui-full-btn");
      this._itemsStack.add(button);
    },

    _createLabel(name, item) {
      const label = new ville.ui.basic.Label(name);
      if (item && typeof item.getRequired === "function" && item.getRequired()) {
        label.getContentElement().setAttribute("data-required", "true");
      }
      this._labels.push(label);
      return label;
    }
  }
});
