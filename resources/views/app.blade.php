<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" @class(['dark' => ($appearance ?? 'system') == 'dark'])>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="csrf-token" content="{{ csrf_token() }}">

        {{-- Inline script to apply saved/system light or dark appearance before paint (zero FOUC) --}}
        <script>
            (function() {
                var stored = null;
                try { stored = window.localStorage.getItem('appearance'); } catch (e) {}
                var mode = stored || '{{ $appearance ?? "system" }}';
                var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
                var isDark = mode === 'dark' || (mode === 'system' && prefersDark);
                var scheme = isDark ? 'dark' : 'light';
                var root = document.documentElement;
                root.classList.toggle('dark', isDark);
                root.classList.toggle('light', !isDark);
                root.setAttribute('data-mantine-color-scheme', scheme);
                root.setAttribute('data-ville-color-scheme', scheme);
            })();
        </script>

        <style>
            :root {
                --app-shell-navbar-width: 16rem;
                --app-shell-navbar-collapsed-width: 4.25rem;
                --app-shell-header-height: 3.5rem;

                --vui-bg-canvas: var(--background, #f8fafc);
                --vui-bg-surface: var(--surface, #ffffff);
                --vui-bg-elevated: var(--surface-secondary, #f1f5f9);
                --vui-bg-hover: rgba(15, 23, 42, 0.05);
                --vui-bg-active: rgba(15, 23, 42, 0.09);
                --vui-border: var(--border, #e2e8f0);
                --vui-border-strong: #cbd5e1;
                --vui-text-primary: var(--foreground, #0f172a);
                --vui-text-secondary: var(--muted, #475569);
                --vui-text-muted: #64748b;
                --vui-accent: var(--accent, var(--villeui-color-filled, var(--mantine-primary-color-filled, #48cd4a)));
                --vui-accent-text: var(--link, var(--villeui-color-text, #2fa332));
                --vui-accent-soft: var(--accent-soft, var(--villeui-color-light, rgba(72, 205, 74, 0.14)));
            }

            html[data-mantine-color-scheme="dark"],
            html[data-ville-color-scheme="dark"],
            html.dark {
                --vui-bg-canvas: var(--background, #0a0a0a);
                --vui-bg-surface: var(--surface, #121214);
                --vui-bg-elevated: var(--surface-secondary, #18181b);
                --vui-bg-hover: rgba(255, 255, 255, 0.06);
                --vui-bg-active: rgba(255, 255, 255, 0.1);
                --vui-border: var(--border, #262629);
                --vui-border-strong: #3f3f46;
                --vui-text-primary: var(--foreground, #fafafa);
                --vui-text-secondary: var(--muted, #a1a1aa);
                --vui-text-muted: #71717a;
                --vui-accent-text: var(--link, var(--villeui-color-text, #69d66c));
            }

            html,
            body {
                margin: 0;
                padding: 0;
                width: 100%;
                min-height: 100dvh;
                overflow-x: hidden;
                scrollbar-gutter: auto !important;
                background-color: var(--vui-bg-canvas);
                color: var(--vui-text-primary);
                box-sizing: border-box;
                font-family: var(--ville-font-sans, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif);
            }

            html:has(.vui-appshell-grid),
            body:has(.vui-appshell-grid) {
                height: 100dvh;
                overflow: hidden;
                scrollbar-gutter: auto !important;
            }

            #app {
                display: none;
            }

            #ville-app,
            .ville-root {
                width: 100%;
                min-height: 100dvh;
                scrollbar-gutter: auto !important;
                box-sizing: border-box;
                background-color: var(--vui-bg-canvas);
                color: var(--vui-text-primary);
            }

            /* ================================================================
             * 1. WELCOME PAGE — LARAVEL 13 SPLIT-CARD & ARTWORK
             * ============================================================== */
            .vui-welcome-view {
                min-height: 100dvh;
                width: 100%;
                display: flex;
                flex-direction: column;
                padding: 1.5rem 1.75rem;
                box-sizing: border-box;
            }
            .vui-welcome-topbar {
                width: 100%;
                max-width: 896px;
                margin: 0 auto;
                display: flex;
                justify-content: flex-end;
                align-items: center;
                gap: 0.75rem;
                flex-shrink: 0;
            }
            .vui-welcome-center {
                flex: 1 1 0%;
                width: 100%;
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 1.5rem 0;
                box-sizing: border-box;
            }
            .vui-welcome-card {
                display: flex;
                flex-direction: row;
                width: 100%;
                max-width: 896px;
                margin: 0 auto;
                border-radius: 12px;
                overflow: hidden;
                border: 1px solid var(--vui-border);
                background: var(--vui-bg-surface);
                box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
            }
            @media (max-width: 900px) {
                .vui-welcome-card {
                    flex-direction: column-reverse;
                    max-width: 440px;
                }
            }
            .vui-welcome-left {
                flex: 1 1 0%;
                padding: 48px 56px;
                display: flex;
                flex-direction: column;
                justify-content: center;
                gap: 16px;
            }
            @media (max-width: 900px) {
                .vui-welcome-left {
                    padding: 28px 24px 36px;
                }
            }
            .vui-welcome-art {
                position: relative;
                width: 438px;
                flex-shrink: 0;
                overflow: hidden;
                background-color: #fff2f2;
                border-left: 1px solid var(--vui-border);
            }
            html[data-mantine-color-scheme="dark"] .vui-welcome-art,
            html.dark .vui-welcome-art {
                background-color: #1d0002;
                border-left-color: rgba(255, 250, 237, 0.16);
            }
            @media (max-width: 900px) {
                .vui-welcome-art {
                    width: 100%;
                    aspect-ratio: 335 / 364;
                    border-left: none;
                    border-bottom: 1px solid var(--vui-border);
                }
            }
            .vui-welcome-art svg.vui-l13-wordmark {
                width: 100%;
                max-width: none;
                display: block;
                color: #F53003;
            }
            html[data-mantine-color-scheme="dark"] .vui-welcome-art svg.vui-l13-wordmark,
            html.dark .vui-welcome-art svg.vui-l13-wordmark {
                color: #F61500;
            }
            .vui-welcome-art svg.vui-l13-num {
                position: relative;
                margin-top: -6.2rem;
                width: 438px;
                max-width: none;
                display: block;
                --stroke-color: #1B1B18;
            }
            html[data-mantine-color-scheme="dark"] .vui-welcome-art svg.vui-l13-num,
            html.dark .vui-welcome-art svg.vui-l13-num {
                --stroke-color: #FF750F;
            }
            .vui-l13-g1 { color: #1B1B18; mix-blend-mode: darken; }
            .vui-l13-g2 { color: #F3BEC7; }
            .vui-l13-g3 { color: #F8B803; mix-blend-mode: color; }
            .vui-l13-g4 { color: #F3BEC7; mix-blend-mode: multiply; }
            .vui-l13-g5 { color: #F3BEC7; mix-blend-mode: hard-light; }
            html[data-mantine-color-scheme="dark"] .vui-l13-g1, html.dark .vui-l13-g1 { color: #000000; mix-blend-mode: normal; }
            html[data-mantine-color-scheme="dark"] .vui-l13-g2, html.dark .vui-l13-g2 { color: #4B0600; }
            html[data-mantine-color-scheme="dark"] .vui-l13-g3, html.dark .vui-l13-g3 { color: #391800; mix-blend-mode: hard-light; }
            html[data-mantine-color-scheme="dark"] .vui-l13-g4, html.dark .vui-l13-g4 { color: #733000; mix-blend-mode: normal; }
            html[data-mantine-color-scheme="dark"] .vui-l13-g5, html.dark .vui-l13-g5 { color: #4B0600; }

            /* ================================================================
             * 2. SEMANTIC APPSHELL LANDMARK GRID (<nav>, <header>, <main>)
             * ============================================================== */
            .vui-appshell-grid {
                height: 100dvh;
                max-height: 100dvh;
                width: 100%;
                overflow: hidden;
                display: grid;
                grid-template-columns: var(--app-shell-navbar-width) minmax(0, 1fr);
                grid-template-rows: var(--app-shell-header-height) minmax(0, 1fr);
                grid-template-areas:
                    "navbar header"
                    "navbar main";
                background-color: var(--vui-bg-canvas);
                color: var(--vui-text-primary);
                transition: grid-template-columns 180ms cubic-bezier(0.2, 0, 0, 1);
            }
            .vui-appshell-grid[data-sidebar-collapsed="true"] {
                grid-template-columns: var(--app-shell-navbar-collapsed-width) minmax(0, 1fr);
            }

            .vui-sidebar {
                grid-area: navbar;
                height: 100dvh;
                display: flex;
                flex-direction: column;
                justify-content: space-between;
                padding: 0.85rem 0.75rem;
                box-sizing: border-box;
                background-color: var(--vui-bg-canvas);
                border-right: none;
                z-index: 40;
                overflow: visible;
            }
            .vui-sidebar[data-collapsed="true"] {
                padding: 0.85rem 0.45rem;
                align-items: center;
            }
            .vui-sidebar-top {
                display: flex;
                flex-direction: column;
                gap: 0.35rem;
                width: 100%;
            }
            .vui-brand-row {
                display: flex;
                align-items: center;
                gap: 0.65rem;
                padding: 0.25rem 0.45rem 0.65rem;
                width: 100%;
                box-sizing: border-box;
            }
            .vui-brand-title {
                font-size: 0.92rem;
                font-weight: 600;
                color: var(--vui-text-primary);
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }
            .vui-sidebar-section-label {
                font-size: 0.73rem;
                font-weight: 500;
                color: var(--vui-text-muted);
                padding: 0.35rem 0.55rem 0.2rem;
                letter-spacing: 0.02em;
            }

            .vui-sidebar[data-collapsed="true"] .vui-brand-title,
            .vui-sidebar[data-collapsed="true"] .vui-sidebar-section-label,
            .vui-sidebar[data-collapsed="true"] .vui-sidebar-footer-links,
            .vui-sidebar[data-collapsed="true"] .vui-user-trigger-text,
            .vui-sidebar[data-collapsed="true"] .vui-user-trigger-chevron {
                display: none !important;
            }
            .vui-sidebar[data-collapsed="true"] .vui-sidebar-top .ville-navlink {
                justify-content: center;
                padding: 0.5rem;
                font-size: 0;
                gap: 0;
            }
            .vui-sidebar[data-collapsed="true"] .vui-sidebar-top .ville-navlink svg {
                width: 1.15rem;
                height: 1.15rem;
            }

            .vui-sidebar-footer {
                position: relative;
                width: 100%;
                display: flex;
                flex-direction: column;
                gap: 0.35rem;
                padding-top: 0.5rem;
            }
            .vui-sidebar-footer-links {
                display: flex;
                flex-direction: column;
                gap: 0.15rem;
                padding-bottom: 0.35rem;
            }
            .vui-footer-link {
                display: flex;
                align-items: center;
                gap: 0.55rem;
                padding: 0.42rem 0.65rem;
                border-radius: 0.45rem;
                font-size: 0.84rem;
                color: var(--vui-text-secondary);
                text-decoration: none;
                transition: background-color 120ms ease, color 120ms ease;
            }
            .vui-footer-link:hover {
                background-color: var(--vui-bg-hover);
                color: var(--vui-text-primary);
            }

            .vui-user-trigger {
                width: 100%;
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 0.6rem;
                padding: 0.45rem 0.5rem;
                border-radius: 0.5rem;
                background: transparent;
                border: 1px solid transparent;
                color: var(--vui-text-primary);
                cursor: pointer;
                transition: background-color 120ms ease, border-color 120ms ease;
            }
            .vui-user-trigger:hover,
            .vui-user-trigger[data-open="true"] {
                background-color: var(--vui-bg-hover);
                border-color: var(--vui-border);
            }
            .vui-user-avatar {
                width: 2rem;
                height: 2rem;
                border-radius: 0.45rem;
                background-color: var(--vui-bg-elevated);
                border: 1px solid var(--vui-border-strong);
                color: var(--vui-text-primary);
                font-size: 0.76rem;
                font-weight: 600;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                flex-shrink: 0;
            }
            .vui-user-trigger-text {
                flex: 1;
                min-width: 0;
                font-size: 0.84rem;
                font-weight: 500;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
                text-align: left;
            }
            .vui-user-trigger-chevron {
                display: inline-flex;
                align-items: center;
                color: var(--vui-text-muted);
            }
            .vui-user-popover {
                position: absolute;
                bottom: calc(100% + 0.45rem);
                left: 0;
                width: 15.25rem;
                background-color: var(--vui-bg-surface);
                border: 1px solid var(--vui-border-strong);
                border-radius: 0.65rem;
                box-shadow: 0 16px 36px -8px rgba(0, 0, 0, 0.25);
                padding: 0.35rem;
                z-index: 120;
                display: flex;
                flex-direction: column;
                gap: 0.2rem;
            }
            html[data-mantine-color-scheme="dark"] .vui-user-popover,
            html.dark .vui-user-popover {
                box-shadow: 0 16px 36px -8px rgba(0, 0, 0, 0.6);
            }
            .vui-user-popover-header {
                display: flex;
                align-items: center;
                gap: 0.65rem;
                padding: 0.5rem 0.55rem;
                border-bottom: 1px solid var(--vui-border);
                margin-bottom: 0.2rem;
            }
            .vui-user-popover-meta {
                display: flex;
                flex-direction: column;
                min-width: 0;
            }
            .vui-user-popover-name {
                font-size: 0.85rem;
                font-weight: 600;
                color: var(--vui-text-primary);
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }
            .vui-user-popover-email {
                font-size: 0.75rem;
                color: var(--vui-text-secondary);
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }

            /* Pinned Top Header & Independently Scrollable Main Region */
            .vui-topbar {
                grid-area: header;
                height: var(--app-shell-header-height);
                min-height: var(--app-shell-header-height);
                padding: 0 1.25rem;
                background-color: var(--vui-bg-surface);
                border-top: 1px solid var(--vui-border);
                border-left: 1px solid var(--vui-border);
                border-right: 1px solid var(--vui-border);
                border-bottom: 1px solid var(--vui-border);
                border-top-left-radius: 0.75rem;
                border-top-right-radius: 0.75rem;
                margin: 0.5rem 0.5rem 0 0;
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 0.75rem;
                box-sizing: border-box;
                z-index: 15;
            }
            .vui-topbar-left {
                display: flex;
                align-items: center;
                gap: 0.65rem;
                min-width: 0;
            }
            .vui-main-content {
                grid-area: main;
                background-color: var(--vui-bg-surface);
                border-left: 1px solid var(--vui-border);
                border-right: 1px solid var(--vui-border);
                border-bottom: 1px solid var(--vui-border);
                margin: 0 0.5rem 0.5rem 0;
                border-bottom-left-radius: 0.75rem;
                border-bottom-right-radius: 0.75rem;
                padding: 1.25rem 1.5rem 1.75rem;
                display: flex;
                flex-direction: column;
                overflow-y: auto;
                overflow-x: hidden;
                box-sizing: border-box;
                outline: none;
            }

            /* Mobile Responsive Drawer & Full-Bleed Header/Main (<= 768px) */
            .vui-mobile-sidebar-backdrop {
                display: none;
            }
            @media (max-width: 768px) {
                .vui-appshell-grid,
                .vui-appshell-grid[data-sidebar-collapsed="true"] {
                    grid-template-columns: minmax(0, 1fr) !important;
                    grid-template-rows: 3.25rem minmax(0, 1fr) !important;
                    grid-template-areas:
                        "header"
                        "main" !important;
                }
                .vui-topbar {
                    width: 100% !important;
                    margin: 0 !important;
                    border-radius: 0 !important;
                    border-top: none !important;
                    border-left: none !important;
                    border-right: none !important;
                    height: 3.25rem !important;
                    min-height: 3.25rem !important;
                    padding: 0 0.75rem !important;
                }
                .vui-main-content {
                    width: 100% !important;
                    margin: 0 !important;
                    border: none !important;
                    border-radius: 0 !important;
                    padding: 1rem !important;
                }
                .vui-sidebar,
                .vui-sidebar[data-collapsed="true"] {
                    position: fixed !important;
                    top: 0 !important;
                    left: 0 !important;
                    bottom: 0 !important;
                    width: min(82dvw, 17.5rem) !important;
                    height: 100dvh !important;
                    padding: 0.95rem 0.85rem !important;
                    align-items: stretch !important;
                    background-color: var(--vui-bg-canvas) !important;
                    border-right: 1px solid var(--vui-border-strong) !important;
                    visibility: hidden;
                    pointer-events: none;
                    z-index: 260 !important;
                    transform: translateX(-105%);
                    transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1), visibility 220ms ease;
                }
                .vui-appshell-grid[data-mobile-drawer-open="true"] .vui-sidebar {
                    transform: translateX(0);
                    visibility: visible;
                    pointer-events: auto;
                    box-shadow: 0 24px 48px -12px rgba(0, 0, 0, 0.45) !important;
                }
                .vui-sidebar[data-collapsed="true"] .vui-brand-title,
                .vui-sidebar[data-collapsed="true"] .vui-sidebar-section-label,
                .vui-sidebar[data-collapsed="true"] .vui-sidebar-footer-links,
                .vui-sidebar[data-collapsed="true"] .vui-user-trigger-text,
                .vui-sidebar[data-collapsed="true"] .vui-user-trigger-chevron {
                    display: revert !important;
                }
                .vui-mobile-sidebar-backdrop {
                    display: block;
                    position: fixed;
                    inset: 0;
                    background-color: rgba(0, 0, 0, 0.55);
                    backdrop-filter: blur(2px);
                    z-index: 250;
                    opacity: 0;
                    pointer-events: none;
                    transition: opacity 200ms ease;
                }
                .vui-appshell-grid[data-mobile-drawer-open="true"] .vui-mobile-sidebar-backdrop {
                    opacity: 1;
                    pointer-events: auto;
                }
            }

            /* ================================================================
             * 3. DASHBOARD — 3-COLUMN PLACEHOLDER GRID + FULL-WIDTH CANVAS
             * ============================================================== */
            .vui-dashboard-grid {
                display: flex;
                flex-direction: column;
                gap: 1rem;
                width: 100%;
                flex: 1 1 auto;
                min-height: calc(100dvh - 7.5rem);
                box-sizing: border-box;
            }
            .vui-dashboard-top-row {
                display: grid;
                grid-template-columns: repeat(3, minmax(0, 1fr));
                gap: 1rem;
                width: 100%;
            }
            @media (max-width: 900px) {
                .vui-dashboard-top-row {
                    grid-template-columns: 1fr;
                }
            }
            .vui-placeholder-card {
                position: relative;
                border-radius: 12px;
                border: 1px solid var(--vui-border);
                background-color: var(--vui-bg-canvas);
                background-image: repeating-linear-gradient(
                    -45deg,
                    transparent,
                    transparent 10px,
                    rgba(148, 163, 184, 0.14) 10px,
                    rgba(148, 163, 184, 0.14) 11px
                );
                box-sizing: border-box;
            }
            html[data-mantine-color-scheme="dark"] .vui-placeholder-card,
            html.dark .vui-placeholder-card {
                background-image: repeating-linear-gradient(
                    -45deg,
                    transparent,
                    transparent 10px,
                    rgba(148, 163, 184, 0.09) 10px,
                    rgba(148, 163, 184, 0.09) 11px
                );
            }
            .vui-placeholder-card--top {
                aspect-ratio: 16 / 9;
                min-height: 130px;
            }
            .vui-placeholder-card--bottom {
                flex: 1 1 0%;
                min-height: 280px;
                width: 100%;
            }

            /* ================================================================
             * 4. SETTINGS VIEW & APPEARANCE SEGMENTED GROUP
             * ============================================================== */
            .vui-settings-container {
                max-width: 52rem;
                width: 100%;
                display: flex;
                flex-direction: column;
                gap: 1.5rem;
            }
            .vui-settings-form {
                display: flex;
                flex-direction: column;
                gap: 1rem;
                max-width: 32rem;
                width: 100%;
            }
            .vui-field-group {
                display: flex;
                flex-direction: column;
                gap: 0.4rem;
            }
            .vui-segmented-group {
                display: inline-flex;
                align-items: center;
                gap: 0.25rem;
                padding: 0.25rem;
                background-color: var(--vui-bg-elevated);
                border: 1px solid var(--vui-border);
                border-radius: 0.55rem;
                width: fit-content;
            }

            /* ================================================================
             * 5. AUTH PAGES — CENTERED VIEWPORT CARD, HEADER & INPUT GROUP
             * ============================================================== */
            .vui-auth-view {
                min-height: 100dvh;
                width: 100%;
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 2rem 1.25rem;
                box-sizing: border-box;
            }
            .vui-auth-card {
                width: 100%;
                max-width: 440px;
                padding: 28px;
                box-sizing: border-box;
                display: flex;
                flex-direction: column;
                gap: 18px;
            }
            .vui-auth-header {
                display: flex;
                flex-direction: column;
                align-items: center;
                text-align: center;
                gap: 0.45rem;
            }
            .vui-auth-footer {
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 0.35rem;
                font-size: 0.875rem;
                color: var(--vui-text-secondary);
            }
            .vui-full-btn {
                width: 100%;
                justify-content: center;
            }

            /* InputGroup + Show/Hide Password Eye Toggle */
            .ville-input-group {
                position: relative;
                display: flex;
                align-items: center;
                width: 100%;
                min-height: 2.25rem;
                border-radius: var(--field-radius, var(--radius, 0.5rem));
                border: 1px solid var(--vui-border);
                background-color: var(--vui-bg-canvas);
                box-sizing: border-box;
            }
            .ville-input-group:focus-within {
                border-color: var(--vui-accent);
            }
            .ville-input-group > .ville-input-group-control.ville-input {
                flex: 1 1 0%;
                min-width: 0;
                border: none !important;
                outline: none !important;
                box-shadow: none !important;
                background: transparent !important;
            }
            .ville-input-group-prefix,
            .ville-input-group-suffix {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                color: var(--vui-text-secondary);
                flex-shrink: 0;
            }
            .ville-input-group-suffix {
                padding-inline-end: 0.4rem;
            }
            .ville-input-group-eye-btn {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                width: 1.75rem;
                height: 1.75rem;
                padding: 0;
                border: none;
                border-radius: 0.35rem;
                background: transparent;
                color: var(--vui-text-secondary);
                cursor: pointer;
            }
            .ville-input-group-eye-btn:hover {
                color: var(--vui-text-primary);
                background-color: var(--vui-bg-hover);
            }

            /* ================================================================
             * 6. TWO-FACTOR AUTH BADGES, QR MODAL & RECOVERY CODES
             * ============================================================== */
            .vui-badge {
                display: inline-flex;
                align-items: center;
                padding: 0.15rem 0.6rem;
                border-radius: 9999px;
                font-size: 0.75rem;
                font-weight: 600;
                border: 1px solid var(--vui-border);
            }
            .vui-badge--disabled {
                background-color: var(--vui-bg-elevated);
                color: var(--vui-text-secondary);
            }
            .vui-badge--enabled {
                background-color: var(--vui-accent-soft);
                border-color: var(--vui-accent);
                color: var(--vui-accent-text);
            }
            .vui-tfa-modal-stack {
                display: flex;
                flex-direction: column;
                gap: 1.15rem;
                width: 100%;
                margin: 0 auto;
                box-sizing: border-box;
            }
            .vui-tfa-pin-group {
                display: flex;
                flex-direction: column;
                align-items: center;
                text-align: center;
                gap: 0.55rem;
                width: 100%;
            }
            .vui-tfa-qr-box {
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 1rem;
                border-radius: 0.65rem;
                background-color: #ffffff;
                border: 1px solid var(--vui-border);
                width: fit-content;
                margin: 0 auto;
            }
            .vui-tfa-secret-box,
            .vui-tfa-codes-box {
                display: flex;
                flex-direction: column;
                gap: 0.45rem;
                padding: 0.85rem 1rem;
                border-radius: 0.6rem;
                background-color: var(--vui-bg-elevated);
                border: 1px solid var(--vui-border);
                width: 100%;
                box-sizing: border-box;
            }
            .vui-tfa-secret-box {
                align-items: center;
                text-align: center;
            }
        </style>

        <title inertia>{{ config('app.name', 'Laravel') }}</title>

        <link rel="icon" href="/favicon.ico" sizes="any">
        <link rel="icon" href="/favicon.svg" type="image/svg+xml">
        <link rel="apple-touch-icon" href="/apple-touch-icon.png">

        {{-- Ville UI Single Bundled CSS File --}}
        @php
            $vuiCssPath = public_path('compiled/source/vuiapp/villeui.css');
            $vuiJsPath = public_path('compiled/source/vuiapp/index.js');
            $vuiCssVer = file_exists($vuiCssPath) ? filemtime($vuiCssPath) : time();
            $vuiJsVer = file_exists($vuiJsPath) ? filemtime($vuiJsPath) : time();
        @endphp
        <link rel="stylesheet" href="/compiled/source/vuiapp/villeui.css?v={{ $vuiCssVer }}">

        {{-- Ville UI Parts-Enabled Boot Bundle --}}
        <script type="text/javascript" src="/compiled/source/vuiapp/index.js?v={{ $vuiJsVer }}" defer></script>
        <x-inertia::head>
            <title>{{ config('app.name', 'Laravel') }}</title>
        </x-inertia::head>
    </head>
    <body class="font-sans antialiased">
        <x-inertia::app />
    </body>
</html>
