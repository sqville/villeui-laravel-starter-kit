/**
 * Dashboard Page (`Part: Dashboard`).
 *
 * Matches Laravel 13's clean starter dashboard skeleton (3-column placeholder
 * cards + full-width main workspace card) styled with the `ville` theme.
 */
ville.Class.define("vuiapp.pages.Dashboard", {
  extend: ville.ui.core.Box,
  include: [vuiapp.pages.MPage],

  construct() {
    this.base(arguments, "div");
    this.addClass("vui-dashboard-grid");

    this.setPageName("Dashboard");
    this.setComponentName("Dashboard");
    this.setPageUrl("/dashboard");

    // Top 3-column placeholder row
    const topGrid = new ville.ui.core.Box("div");
    topGrid.addClass("vui-dashboard-top-row");

    for (let i = 0; i < 3; i++) {
      const card = new ville.ui.core.Box("div");
      card.addClass("vui-placeholder-card");
      card.addClass("vui-placeholder-card--top");
      topGrid.add(card);
    }

    // Bottom full-width workspace placeholder
    const bottomCard = new ville.ui.core.Box("div");
    bottomCard.addClass("vui-placeholder-card");
    bottomCard.addClass("vui-placeholder-card--bottom");

    this.add(topGrid, bottomCard);
  }
});
