# Ville UI Laravel Starter Kit

A community **Laravel 13 + Inertia v3** starter kit powered by **Ville UI** (`@villeui/core`, pure ES2025 JavaScript, `ville` theme) with lazy-loaded `compile.json` Parts and a single bundled stylesheet.

## Features

- **Laravel 13 + Inertia v3 + Fortify** authentication scaffolding (Log in, Register, Forgot Password, Confirm Password, Two-Factor Authentication with QR code setup & recovery codes)
- **Ville UI `ville` Theme** with live **Light / Dark / System** switching (zero-FOUC boot + persistent preference)
- **WAI-ARIA Landmark AppShell** with collapsible desktop sidebar, mobile slide-out drawer, semantic `Breadcrumbs`, and user menu popover
- **9 Lazy-Loaded Parts** (`boot`, `Welcome`, `Dashboard`, `app.AppShell`, `auth.Login`, `auth.Register`, `auth.ForgotPassword`, `auth.ConfirmPassword`, `app.SettingsView`) configured in `resources/vuiapp/compile.json`
- **Zero TypeScript / Zero SSR Daemon** required in Iteration 1

## Installation

### Using the Laravel Installer

```bash
laravel new my-app --using=villesoftware/villeui-laravel-starter-kit
cd my-app
npm install && npm run build
```

### Using Composer

```bash
composer create-project villesoftware/villeui-laravel-starter-kit my-app
cd my-app
npm install && npm run build
```

## Development

```bash
# Watch resources/vuiapp/ and rebuild Parts automatically on save
npm run watch

# Build source & production Part bundles + single villeui.css
npm run build

# Run Ville UI Parts contract test
npm run test:parts

# Run Laravel test suite
php artisan test
```

## License

The Ville UI Laravel Starter Kit is open-sourced software licensed under the [MIT license](LICENSE).

Laravel application skeleton files and starter kit SVG assets are © Laravel Holdings Inc. under the MIT License. Laravel is a registered trademark of Laravel Holdings Inc.
