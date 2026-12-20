/**
 * Central Site Footer Component (apisit-man.github.io)
 * Renders a unified, bilingual (TH/EN), theme-aware footer across all pages.
 * Automatically resolves relative paths from its <script src="...assets/js/site-footer.js"> tag.
 */
(function () {
    'use strict';

    // Capture script src synchronously while executing
    var currentScript = document.currentScript;
    var rootPrefix = '';
    if (currentScript && currentScript.getAttribute('src')) {
        var src = currentScript.getAttribute('src');
        var idx = src.indexOf('assets/js/site-footer.js');
        if (idx !== -1) {
            rootPrefix = src.substring(0, idx);
        }
    }

    function injectStyles() {
        if (document.getElementById('site-footer-styles')) return;
        var style = document.createElement('style');
        style.id = 'site-footer-styles';
        style.textContent = [
            '.site-footer {',
            '  background-color: #f1f5f9;',
            '  border-top: 1px solid rgba(226, 232, 240, 0.8);',
            '  color: #64748b;',
            '  text-align: center;',
            '  padding: 2.25rem 1rem;',
            '  margin-top: 2rem;',
            '  transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease;',
            '  font-family: "Prompt", "Plus Jakarta Sans", system-ui, -apple-system, sans-serif;',
            '  line-height: 1.6;',
            '  box-sizing: border-box;',
            '  width: 100%;',
            '}',
            'html.dark .site-footer, body.dark .site-footer, [data-theme="dark"] .site-footer {',
            '  background-color: #020617;',
            '  border-top-color: rgba(30, 41, 59, 0.8);',
            '  color: #94a3b8;',
            '}',
            '.site-footer-inner {',
            '  max-width: 64rem;',
            '  margin: 0 auto;',
            '  display: flex;',
            '  flex-direction: column;',
            '  align-items: center;',
            '  gap: 0.5rem;',
            '}',
            '.site-footer-visitor { margin-bottom: 0.35rem; }',
            '.site-footer-note {',
            '  font-size: 0.75rem;',
            '  color: #64748b;',
            '  background: rgba(255, 255, 255, 0.7);',
            '  border: 1px solid rgba(203, 213, 225, 0.8);',
            '  border-radius: 0.75rem;',
            '  padding: 0.5rem 0.9rem;',
            '  margin-bottom: 0.5rem;',
            '  max-width: 48rem;',
            '}',
            'html.dark .site-footer-note, body.dark .site-footer-note, [data-theme="dark"] .site-footer-note {',
            '  color: #94a3b8;',
            '  background: rgba(15, 23, 42, 0.7);',
            '  border-color: rgba(51, 65, 85, 0.8);',
            '}',
            '.site-footer-socials {',
            '  display: flex;',
            '  align-items: center;',
            '  justify-content: center;',
            '  gap: 0.75rem;',
            '  margin-bottom: 0.35rem;',
            '}',
            '.site-footer-social-btn {',
            '  display: inline-flex;',
            '  align-items: center;',
            '  justify-content: center;',
            '  width: 2.25rem;',
            '  height: 2.25rem;',
            '  border-radius: 0.75rem;',
            '  background-color: #ffffff;',
            '  border: 1px solid rgba(226, 232, 240, 0.9);',
            '  color: #64748b;',
            '  text-decoration: none;',
            '  transition: color 0.15s ease, border-color 0.15s ease, transform 0.15s ease;',
            '}',
            '.site-footer-social-btn:hover {',
            '  color: #7c3aed;',
            '  border-color: #c4b5fd;',
            '  transform: translateY(-1px);',
            '}',
            'html.dark .site-footer-social-btn, body.dark .site-footer-social-btn, [data-theme="dark"] .site-footer-social-btn {',
            '  background-color: #0f172a;',
            '  border-color: #1e293b;',
            '  color: #94a3b8;',
            '}',
            'html.dark .site-footer-social-btn:hover, body.dark .site-footer-social-btn:hover, [data-theme="dark"] .site-footer-social-btn:hover {',
            '  color: #a78bfa;',
            '  border-color: #4c1d95;',
            '}',
            '.site-footer-social-btn svg { width: 1rem; height: 1rem; fill: currentColor; display: block; }',
            '.site-footer-author {',
            '  font-size: 0.8125rem;',
            '  font-weight: 600;',
            '  color: #334155;',
            '  margin: 0;',
            '}',
            'html.dark .site-footer-author, body.dark .site-footer-author, [data-theme="dark"] .site-footer-author {',
            '  color: #cbd5e1;',
            '}',
            '.site-footer-copy {',
            '  font-size: 0.75rem;',
            '  color: #64748b;',
            '  margin: 0;',
            '}',
            'html.dark .site-footer-copy, body.dark .site-footer-copy, [data-theme="dark"] .site-footer-copy {',
            '  color: #94a3b8;',
            '}',
            '.site-footer-nav {',
            '  font-size: 0.75rem;',
            '  color: #64748b;',
            '  margin: 0.15rem 0 0;',
            '  display: flex;',
            '  flex-wrap: wrap;',
            '  align-items: center;',
            '  justify-content: center;',
            '  gap: 0.45rem;',
            '}',
            '.site-footer a.site-footer-link {',
            '  color: inherit;',
            '  text-decoration: none;',
            '  font-weight: 500;',
            '  transition: color 0.15s ease;',
            '}',
            '.site-footer a.site-footer-link:hover { color: #7c3aed; }',
            'html.dark .site-footer a.site-footer-link:hover, body.dark .site-footer a.site-footer-link:hover, [data-theme="dark"] .site-footer a.site-footer-link:hover {',
            '  color: #a78bfa;',
            '}',
            '.site-footer-tagline {',
            '  font-size: 0.6875rem;',
            '  color: #94a3b8;',
            '  margin: 0.15rem 0 0;',
            '}',
            'html.dark .site-footer-tagline, body.dark .site-footer-tagline, [data-theme="dark"] .site-footer-tagline {',
            '  color: #64748b;',
            '}'
        ].join('\n');
        document.head.appendChild(style);
    }

    function detectLang(el) {
        var explicit = el && el.getAttribute('data-lang');
        if (explicit) return explicit.toLowerCase().startsWith('en') ? 'en' : 'th';
        var htmlLang = (document.documentElement.getAttribute('lang') || '').toLowerCase();
        if (htmlLang.startsWith('en')) return 'en';
        if (htmlLang.startsWith('th')) return 'th';
        var path = (window.location.pathname || '').toLowerCase();
        if (path.indexOf('-en.html') !== -1) return 'en';
        return 'th';
    }

    function buildVisitorHtml(lang) {
        var label = lang === 'en' ? 'Visitors' : 'สถิติผู้เข้าชม';
        var totalPrefix = lang === 'en' ? 'Total ' : 'รวมทั้งหมด ';
        var totalSuffix = lang === 'en' ? '' : ' ครั้ง';
        return (
            '<div class="site-footer-visitor flex justify-center">' +
            '<div id="visitor-badge" class="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-xs shadow-xs backdrop-blur-xs transition-colors">' +
            '<span class="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 font-medium">' +
            '<span class="relative flex h-2 w-2">' +
            '<span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>' +
            '<span class="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>' +
            '</span>' +
            label +
            '</span>' +
            '<span class="h-3 w-px bg-slate-200 dark:bg-slate-700"></span>' +
            '<span class="text-slate-500 dark:text-slate-400">' +
            totalPrefix + '<span id="visitor-total" class="font-semibold text-slate-800 dark:text-slate-200 font-mono">...</span>' + totalSuffix +
            '</span>' +
            '</div>' +
            '</div>'
        );
    }

    function buildFooterHtml(lang, options) {
        options = options || {};
        var isEn = lang === 'en';
        var homeHref = rootPrefix + (isEn ? 'index-en.html' : 'index.html');
        var aboutHref = rootPrefix + (isEn ? 'about-en.html' : 'about.html');
        var sitemapHref = rootPrefix + (isEn ? 'sitemap-en.html' : 'sitemap.html');

        var copy = isEn
            ? {
                  author: 'Developed & Published by Dr. Apisit Tongchai · Independent Educator & Researcher',
                  copyright: '© 2026 Apisit Tongchai. All Rights Reserved · ',
                  home: 'Home',
                  about: 'About',
                  sitemap: 'Sitemap',
                  tagline: 'Empowering learning through Science, STEM, and AI for Education'
              }
            : {
                  author: 'พัฒนาและเผยแพร่โดย ดร.อภิสิทธิ์ ธงไชย (Dr. Apisit Tongchai) · นักวิจัยและนักการศึกษา',
                  copyright: '© 2026 อภิสิทธิ์ ธงไชย. สงวนลิขสิทธิ์ทั้งหมด (All Rights Reserved) · ',
                  home: 'หน้าแรก',
                  about: 'เกี่ยวกับผู้จัดทำ',
                  sitemap: 'แผนผังเว็บไซต์',
                  tagline: 'ขับเคลื่อนการเรียนรู้ด้วยวิทยาศาสตร์ เทคโนโลยีสะเต็ม (STEM) และปัญญาประดิษฐ์เพื่อการศึกษา'
              };

        var socials =
            '<div class="site-footer-socials">' +
            '<a class="site-footer-social-btn" aria-label="LinkedIn" href="https://www.linkedin.com/in/apisit-tongchai-6a5333100/" target="_blank" rel="noopener noreferrer">' +
            '<svg viewBox="0 0 24 24"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.2V10.9H6.46M7.83 6.45a1.64 1.64 0 0 0-1.64 1.64c0 .91.73 1.64 1.64 1.64 1 0 1.64-.73 1.64-1.64 0-.91-.64-1.64-1.64-1.64Z"/></svg>' +
            '</a>' +
            '<a class="site-footer-social-btn" aria-label="Facebook" href="https://web.facebook.com/apisit.tongchai" target="_blank" rel="noopener noreferrer">' +
            '<svg viewBox="0 0 24 24"><path d="M12 2.04c-5.5 0-10 4.49-10 10.02 0 5 3.66 9.15 8.44 9.9v-7H7.9v-2.9h2.54V9.85c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.23.19 2.23.19v2.47h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.45 2.9h-2.33v7a10 10 0 0 0 8.44-9.9c0-5.53-4.5-10.02-10-10.02Z"/></svg>' +
            '</a>' +
            '<a class="site-footer-social-btn" aria-label="YouTube" href="https://www.youtube.com/@lifelucky" target="_blank" rel="noopener noreferrer">' +
            '<svg viewBox="0 0 24 24"><path d="m10 15 5.19-3L10 9v6m11.56-7.83c.13.47.22 1.1.28 1.9.07.8.1 1.49.1 2.09L22 12c0 2.19-.16 3.8-.44 4.83-.25.9-.83 1.48-1.73 1.73-.47.13-1.33.22-2.65.28-1.3.07-2.49.1-3.59.1L12 22c-4.19 0-6.8-.16-7.83-.44-.9-.25-1.48-.83-1.73-1.73-.13-.47-.22-1.1-.28-1.9-.07-.8-.1-1.49-.1-2.09L2 12c0-2.19.16-3.8.44-4.83.25-.9.83-1.48 1.73-1.73Z"/></svg>' +
            '</a>' +
            '<a class="site-footer-social-btn" aria-label="GitHub" href="https://github.com/apisit-man" target="_blank" rel="noopener noreferrer">' +
            '<svg viewBox="0 0 24 24"><path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.1-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2Z"/></svg>' +
            '</a>' +
            '</div>';

        var visitorHtml = options.showVisitor ? buildVisitorHtml(lang) : '';
        var noteHtml = options.note ? '<div class="site-footer-note">' + options.note + '</div>' : '';

        return (
            '<div class="site-footer-inner">' +
            visitorHtml +
            noteHtml +
            socials +
            '<p class="site-footer-author">' + copy.author + '</p>' +
            '<p class="site-footer-copy">' +
            copy.copyright +
            '<a class="site-footer-link" href="https://apisit-man.github.io">apisit-man.github.io</a>' +
            '</p>' +
            '<nav class="site-footer-nav" aria-label="Footer Navigation">' +
            '<a class="site-footer-link" href="' + homeHref + '">' + copy.home + '</a>' +
            '<span aria-hidden="true">•</span>' +
            '<a class="site-footer-link" href="' + aboutHref + '">' + copy.about + '</a>' +
            '<span aria-hidden="true">•</span>' +
            '<a class="site-footer-link" href="' + sitemapHref + '">' + copy.sitemap + '</a>' +
            '</nav>' +
            '<p class="site-footer-tagline">' + copy.tagline + '</p>' +
            '</div>'
        );
    }

    function render(targetEl, overrideLang) {
        injectStyles();
        var footer = targetEl || document.querySelector('footer.site-footer, footer[data-site-footer]');
        if (!footer) {
            footer = document.createElement('footer');
            footer.className = 'site-footer';
            document.body.appendChild(footer);
        } else {
            footer.className = 'site-footer';
        }
        var lang = overrideLang || detectLang(footer);
        var showVisitor = footer.getAttribute('data-visitor') === 'true';
        var note = footer.getAttribute('data-note') || '';
        footer.innerHTML = buildFooterHtml(lang, { showVisitor: showVisitor, note: note });
    }

    window.renderSiteFooter = function (lang) {
        render(null, lang);
    };

    var initialTarget = document.querySelector('footer.site-footer, footer[data-site-footer]');
    if (initialTarget) {
        render(initialTarget);
    } else if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function () {
            render();
        });
    } else {
        render();
    }
})();
