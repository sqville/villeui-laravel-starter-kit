/**
 * Page metadata mixin (`vuiapp.pages.MPage`) for Inertia.js + Ville UI Parts.
 */
ville.Mixin.define("vuiapp.pages.MPage", {
  properties: {
    /** Page's canonical URL path (e.g. "/dashboard", "/settings/profile") */
    pageUrl: {
      check: "String",
      nullable: true,
      init: null
    },

    /** Page's human-readable title for the AppShell header & document.title */
    pageName: {
      check: "String",
      nullable: true,
      init: null
    },

    /** Associated Inertia component & compile.json Part name */
    componentName: {
      check: "String",
      nullable: true,
      init: null
    }
  }
});
