// Centralized Site Catalog Counts (Single Source of Truth)
window.SITE_CATALOG = {
    total: 50,
    highlights: 12,
    hubs: 6,
    categories: {
        games: 7,
        gis: 2,
        science: 15,
        logic: 16,
        ai: 2,
        tools: 8
    }
};

document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-catalog-count]').forEach(el => {
        const key = el.getAttribute('data-catalog-count');
        if (key === 'total') {
            el.textContent = `${window.SITE_CATALOG.total}+`;
        } else if (window.SITE_CATALOG.categories[key] !== undefined) {
            el.textContent = String(window.SITE_CATALOG.categories[key]);
        }
    });
});

// Mobile menu toggle
const mobileMenuButton = document.getElementById('mobile-menu-button');
const mobileMenu = document.getElementById('mobile-menu');

if (mobileMenuButton && mobileMenu) {
    mobileMenuButton.addEventListener('click', () => {
        mobileMenu.classList.toggle('hidden');
    });
}

// Theme Switcher Logic
const themeToggleBtn = document.getElementById('theme-toggle');
const themeToggleMobileBtn = document.getElementById('theme-toggle-mobile');

function toggleTheme() {
    if (document.documentElement.classList.contains('dark')) {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('theme', 'light');
    } else {
        document.documentElement.classList.add('dark');
        localStorage.setItem('theme', 'dark');
    }
}

if (themeToggleBtn) themeToggleBtn.addEventListener('click', toggleTheme);
if (themeToggleMobileBtn) themeToggleMobileBtn.addEventListener('click', toggleTheme);

// Filter tabs (if any exist)
function showTab(tab) {
    const allLists = document.querySelectorAll('[id^="showcase-"]');
    allLists.forEach(list => list.classList.add('hidden'));

    const allBtns = document.querySelectorAll('[id^="filter-"]');
    allBtns.forEach(btn => {
        btn.className = "px-5 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:border-brand-500/50 shadow-sm whitespace-nowrap focus:outline-none";
    });

    const selectedList = document.getElementById(`showcase-${tab}`);
    if (selectedList) selectedList.classList.remove('hidden');

    const activeBtn = document.getElementById(`filter-${tab}-btn`);
    if (activeBtn) {
        activeBtn.className = "px-5 py-2.5 rounded-lg text-sm font-bold transition-all duration-200 bg-brand-600 text-white shadow-sm whitespace-nowrap focus:outline-none";
    }
}

// Search Logic
document.addEventListener('DOMContentLoaded', () => {
    const searchModal = document.getElementById('search-modal');
    const searchBackdrop = document.getElementById('search-backdrop');
    const searchModalContent = document.getElementById('search-modal-content');
    const searchInput = document.getElementById('search-input');
    const searchClose = document.getElementById('search-close');
    const searchToggleDesktop = document.getElementById('search-toggle-desktop');
    const searchToggleMobile = document.getElementById('search-toggle-mobile');
    const searchResults = document.getElementById('search-results');
    const searchEmpty = document.getElementById('search-empty');
    const searchInitial = document.getElementById('search-initial');

    // Default to 'th' or read from lang attribute if needed
    const currentLang = document.documentElement.lang || 'th';

    function openSearch() {
        if (!searchModal) return;
        searchModal.classList.remove('hidden');
        setTimeout(() => {
            searchBackdrop.classList.remove('opacity-0');
            searchBackdrop.classList.add('opacity-100');
            searchModalContent.classList.remove('opacity-0', 'scale-95');
            searchModalContent.classList.add('opacity-100', 'scale-100');
            searchInput.focus();
        }, 10);
    }

    function closeSearch() {
        if (!searchModal) return;
        searchBackdrop.classList.remove('opacity-100');
        searchBackdrop.classList.add('opacity-0');
        searchModalContent.classList.remove('opacity-100', 'scale-100');
        searchModalContent.classList.add('opacity-0', 'scale-95');
        setTimeout(() => {
            searchModal.classList.add('hidden');
        }, 300);
    }

    if (searchToggleDesktop) searchToggleDesktop.addEventListener('click', openSearch);
    if (searchToggleMobile) searchToggleMobile.addEventListener('click', openSearch);
    if (searchClose) searchClose.addEventListener('click', closeSearch);
    if (searchBackdrop) searchBackdrop.addEventListener('click', closeSearch);

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && searchModal && !searchModal.classList.contains('hidden')) {
            closeSearch();
        }
    });

    document.querySelectorAll('.search-suggest').forEach(btn => {
        btn.addEventListener('click', () => {
            searchInput.value = btn.textContent;
            performSearch(btn.textContent);
        });
    });

    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            performSearch(e.target.value);
        });
    }

    function performSearch(query) {
        query = query.toLowerCase().trim();
        if (!query) {
            searchResults.classList.add('hidden');
            searchEmpty.classList.add('hidden');
            searchInitial.classList.remove('hidden');
            return;
        }

        searchInitial.classList.add('hidden');
        const data = typeof searchData !== 'undefined' ? (searchData[currentLang] || []) : [];
        
        const queryTokens = query.split(/\s+/).filter(Boolean);
        const scoredResults = [];

        data.forEach(item => {
            const title = (item.title || '').toLowerCase();
            const desc = (item.description || '').toLowerCase();
            const tags = (item.tags || []).map(t => t.toLowerCase());
            
            // Check if every token matches title, desc, or tags
            const matchesAll = queryTokens.every(tok => 
                title.includes(tok) || desc.includes(tok) || tags.some(t => t.includes(tok))
            );

            if (matchesAll) {
                let score = 0;
                queryTokens.forEach(tok => {
                    if (title === tok) score += 100;
                    else if (title.startsWith(tok)) score += 60;
                    else if (title.includes(tok)) score += 40;
                    if (tags.includes(tok)) score += 50;
                    else if (tags.some(t => t.includes(tok))) score += 25;
                    if (desc.includes(tok)) score += 10;
                });
                scoredResults.push({ item, score });
            }
        });

        scoredResults.sort((a, b) => b.score - a.score);
        const results = scoredResults.map(r => r.item);

        if (results.length === 0) {
            searchResults.classList.add('hidden');
            searchEmpty.classList.remove('hidden');
        } else {
            searchEmpty.classList.add('hidden');
            searchResults.classList.remove('hidden');
            renderResults(results);
        }
    }

    function renderResults(results) {
        searchResults.innerHTML = results.map(item => `
            <a href="${item.url}" class="flex items-start gap-4 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group">
                <div class="flex-shrink-0 w-10 h-10 rounded-lg bg-brand-50 dark:bg-brand-900/30 flex items-center justify-center text-xl shadow-sm border border-brand-100 dark:border-brand-900/50">
                    ${item.icon || '🔍'}
                </div>
                <div>
                    <h4 class="text-sm font-bold text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors flex items-center gap-2">
                        ${item.title}
                        <span class="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300 font-medium border border-slate-200 dark:border-slate-600">${item.type || 'Result'}</span>
                    </h4>
                    <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">${item.description}</p>
                </div>
            </a>
        `).join('');
    }

    if (searchResults) {
        searchResults.addEventListener('click', (e) => {
            const anchor = e.target.closest('a');
            if (!anchor) return;
            const href = anchor.getAttribute('href');
            if (!href) return;

            // Check if link points to an anchor on the current page
            const currentPath = window.location.pathname.split('/').pop() || 'index.html';
            const hashIndex = href.indexOf('#');

            if (hashIndex !== -1) {
                const targetPage = href.substring(0, hashIndex).replace(/^\.\//, '');
                const targetId = href.substring(hashIndex + 1);

                const isCurrentPage = !targetPage || 
                    targetPage === currentPath || 
                    (currentPath === '' && (targetPage === 'index.html' || targetPage === 'index-en.html'));

                if (isCurrentPage && targetId) {
                    const targetEl = document.getElementById(targetId);
                    if (targetEl) {
                        e.preventDefault();
                        closeSearch();
                        setTimeout(() => {
                            targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
                            history.pushState(null, '', `#${targetId}`);
                        }, 100);
                        return;
                    }
                }
            }
            closeSearch();
        });
    }
});


window.currentCategory = 'all';

function applyInnovationsFilter() {
    const grid = document.getElementById('games-grid');
    if (!grid) return;
    const searchInput = document.getElementById('innovations-search');
    const searchTerm = (searchInput ? searchInput.value : '').toLowerCase().trim();
    const clearBtn = document.getElementById('innovations-search-clear');
    if (clearBtn) {
        clearBtn.classList.toggle('hidden', !searchTerm);
    }
    const category = window.currentCategory || 'all';

    const cards = grid.children;
    let visibleCount = 0;
    for (let i = 0; i < cards.length; i++) {
        const card = cards[i];
        if (!card.hasAttribute('data-category')) continue;
        const matchesCat = (category === 'all' || card.dataset.category === category);
        const cardText = card.textContent.toLowerCase();
        const matchesSearch = !searchTerm || cardText.includes(searchTerm);

        if (matchesCat && matchesSearch) {
            card.style.display = 'flex';
            card.style.opacity = '1';
            visibleCount++;
        } else {
            card.style.display = 'none';
        }
    }

    const emptyState = document.getElementById('innovations-empty');
    if (emptyState) {
        emptyState.classList.toggle('hidden', visibleCount > 0);
    }
}

window.filterCategory = function(category) {
    window.currentCategory = category;

    // Scroll to the innovations section if not already there
    const section = document.getElementById('innovations');
    if (section) {
        const rect = section.getBoundingClientRect();
        if (rect.top < 0 || rect.bottom > window.innerHeight) {
            section.scrollIntoView({ behavior: 'smooth' });
        }
    }

    // Update filter buttons UI (Segmented Control style)
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
        const badge = btn.querySelector('span');
        const isSelected = btn.dataset.filter === category;
        btn.setAttribute('aria-selected', isSelected ? 'true' : 'false');
        if (isSelected) {
            btn.classList.add('active', 'bg-white', 'dark:bg-slate-700', 'text-brand-600', 'dark:text-brand-300', 'shadow-sm', 'font-bold');
            btn.classList.remove('text-slate-600', 'dark:text-slate-300', 'font-medium');
            if (badge) {
                badge.classList.add('bg-brand-100', 'dark:bg-brand-900/50', 'text-brand-700', 'dark:text-brand-300');
                badge.classList.remove('bg-slate-200/70', 'dark:bg-slate-600/50', 'text-slate-500', 'dark:text-slate-400');
            }
        } else {
            btn.classList.remove('active', 'bg-white', 'dark:bg-slate-700', 'text-brand-600', 'dark:text-brand-300', 'shadow-sm', 'font-bold');
            btn.classList.add('text-slate-600', 'dark:text-slate-300', 'font-medium');
            if (badge) {
                badge.classList.remove('bg-brand-100', 'dark:bg-brand-900/50', 'text-brand-700', 'dark:text-brand-300');
                badge.classList.add('bg-slate-200/70', 'dark:bg-slate-600/50', 'text-slate-500', 'dark:text-slate-400');
            }
        }
    });

    applyInnovationsFilter();

    // Update category filter notice
    const noticeEl = document.getElementById('category-filter-notice');
    const noticeText = document.getElementById('category-filter-text');
    const noticeLink = document.getElementById('category-filter-link');

    if (noticeEl && noticeText && noticeLink) {
        const isEnglish = (document.documentElement.lang === 'en') || window.location.pathname.includes('-en');
        const c = window.SITE_CATALOG.categories;
        const categoryMap = {
            'gis': { page: 'category-gis.html', pageEn: 'category-gis-en.html', th: `กำลังแสดง 1 ระบบเด่นในหมวดภูมิสารสนเทศ & สิ่งแวดล้อม (จากทั้งหมด ${c.gis} รายการ)`, en: `Showing 1 featured Geo-Informatics dashboard (out of ${c.gis} items)`, btnTh: `เปิดดูครบทั้งหมด ${c.gis} รายการในหมวดนี้ →`, btnEn: `Explore all ${c.gis} dashboards in this category →` },
            'science': { page: 'category-science.html', pageEn: 'category-science-en.html', th: `กำลังแสดง 4 ไฮไลต์เด่นในหมวดแบบจำลองวิทย์ (จากทั้งหมด ${c.science} รายการ)`, en: `Showing 4 featured science simulations (out of ${c.science} items)`, btnTh: `เปิดดูครบทั้งหมด ${c.science} รายการในหมวดนี้ →`, btnEn: `Explore all ${c.science} simulations in this category →` },
            'logic': { page: 'category-logic.html', pageEn: 'category-logic-en.html', th: `กำลังแสดง 2 ไฮไลต์เด่นในหมวดตรรกะ & โค้ดดิ้ง (จากทั้งหมด ${c.logic} รายการ)`, en: `Showing 2 featured logic & coding games (out of ${c.logic} items)`, btnTh: `เปิดดูครบทั้งหมด ${c.logic} รายการในหมวดนี้ →`, btnEn: `Explore all ${c.logic} games in this category →` },
            'games': { page: 'category-games.html', pageEn: 'category-games-en.html', th: `กำลังแสดง 1 ไฮไลต์เด่นในหมวดเกม 3D & สันทนาการ (จากทั้งหมด ${c.games} รายการ)`, en: `Showing 1 featured 3D game & simulator (out of ${c.games} items)`, btnTh: `เปิดดูครบทั้งหมด ${c.games} รายการในหมวดนี้ →`, btnEn: `Explore all ${c.games} games in this category →` },
            'ai': { page: 'category-ai.html', pageEn: 'category-ai-en.html', th: `กำลังแสดงครบทั้ง ${c.ai} รายการในหมวด AI เพื่อการศึกษา`, en: `Showing all ${c.ai} projects in Educational AI`, btnTh: 'เปิดดูหน้ารวมหมวด AI เพื่อการศึกษา →', btnEn: 'Open Educational AI category page →' },
            'tools': { page: 'category-tools.html', pageEn: 'category-tools-en.html', th: `กำลังแสดง 2 ไฮไลต์เด่นในหมวดเครื่องมือช่วยสอน (จากทั้งหมด ${c.tools} รายการ)`, en: `Showing 2 featured teaching tools (out of ${c.tools} items)`, btnTh: `เปิดดูครบทั้งหมด ${c.tools} รายการในหมวดนี้ →`, btnEn: `Explore all ${c.tools} tools in this category →` }
        };

        if (category !== 'all' && categoryMap[category]) {
            const info = categoryMap[category];
            noticeText.textContent = isEnglish ? info.en : info.th;
            noticeLink.textContent = isEnglish ? info.btnEn : info.btnTh;
            noticeLink.href = (isEnglish && info.pageEn) ? info.pageEn : info.page;
            noticeEl.classList.remove('hidden');
        } else {
            noticeEl.classList.add('hidden');
        }
    }
};

document.addEventListener('DOMContentLoaded', () => {
    const innovationsSearch = document.getElementById('innovations-search');
    const clearBtn = document.getElementById('innovations-search-clear');
    if (innovationsSearch) {
        innovationsSearch.addEventListener('input', applyInnovationsFilter);
    }
    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            innovationsSearch.value = '';
            applyInnovationsFilter();
            innovationsSearch.focus();
        });
    }

    const urlParams = new URLSearchParams(window.location.search);
    const category = urlParams.get('category');
    if (category) {
        setTimeout(() => {
            if (window.filterCategory) window.filterCategory(category);
        }, 300);
    }

    // Notice for PC-only games clicked on mobile devices
    document.querySelectorAll('a[data-pc-only="true"]').forEach(link => {
        link.addEventListener('click', (e) => {
            const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || window.innerWidth <= 768;
            if (isMobile) {
                const proceed = confirm('💻 เกมนี้เล่นได้กับ computer เท่านั้น\n\nแบบจำลองนี้ไม่เหมาะต่อการเล่นบนโทรศัพท์มือถือ แนะนำให้เปิดใช้งานบนเครื่องคอมพิวเตอร์\n\nคุณยังต้องการเปิดต่อไปหรือไม่?');
                if (!proceed) {
                    e.preventDefault();
                }
            }
        });
    });

    // Enhanced Smooth Hash Navigation & Mobile Menu Auto-Close
    function scrollToTarget(targetId) {
        const target = document.getElementById(targetId);
        if (!target) return;
        const headerOffset = 80;
        const elementPosition = target.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

        window.scrollTo({
            top: offsetPosition,
            behavior: 'smooth'
        });
    }

    document.querySelectorAll('a[href*="#"]').forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            if (!href || href === '#' || href.startsWith('#!')) return;

            const url = new URL(link.href, window.location.href);
            // Check if link points to current page
            const isSamePage = url.pathname === window.location.pathname || 
                               (url.pathname.endsWith('/index.html') && window.location.pathname.endsWith('/')) ||
                               (url.pathname.endsWith('/') && window.location.pathname.endsWith('/index.html'));

            if (isSamePage && url.hash) {
                const targetId = url.hash.slice(1);
                const targetEl = document.getElementById(targetId);
                if (targetEl) {
                    e.preventDefault();
                    if (mobileMenu && !mobileMenu.classList.contains('hidden')) {
                        mobileMenu.classList.add('hidden');
                    }
                    scrollToTarget(targetId);
                    history.pushState(null, '', url.hash);
                }
            }
        });
    });

    // Handle hash on initial page load (e.g. from external link, other page, or refresh)
    function handleInitialHash() {
        if (window.location.hash) {
            const targetId = window.location.hash.slice(1);
            const target = document.getElementById(targetId);
            if (target) {
                setTimeout(() => {
                    scrollToTarget(targetId);
                }, 150);
            }
        }
    }

    if (document.readyState === 'complete') {
        handleInitialHash();
    } else {
        window.addEventListener('load', handleInitialHash);
    }
});


// Academic Research Filter Functionality
window.filterResearch = function(type) {
    const buttons = document.querySelectorAll('.research-filter-btn');
    const items = document.querySelectorAll('.research-item');

    buttons.forEach(btn => {
        const isSelected = btn.dataset.filter === type;
        btn.setAttribute('aria-selected', isSelected ? 'true' : 'false');
        const badge = btn.querySelector('.research-filter-badge');

        if (isSelected) {
            btn.className = 'research-filter-btn active px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-white dark:bg-slate-700 text-brand-600 dark:text-brand-300 shadow-sm transition-all duration-200';
            if (badge) {
                badge.className = 'research-filter-badge ml-1.5 px-1.5 py-0.5 rounded-md text-[11px] font-bold bg-brand-100 dark:bg-brand-900/50 text-brand-700 dark:text-brand-300';
            }
        } else {
            btn.className = 'research-filter-btn px-4 py-2 rounded-xl text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-slate-700/50 transition-all duration-200';
            if (badge) {
                badge.className = 'research-filter-badge ml-1.5 px-1.5 py-0.5 rounded-md text-[11px] font-bold bg-slate-200/70 dark:bg-slate-600/50 text-slate-500 dark:text-slate-400';
            }
        }
    });

    items.forEach(item => {
        const itemType = item.dataset.researchType;
        if (type === 'all' || itemType === type) {
            item.classList.remove('hidden');
        } else {
            item.classList.add('hidden');
        }
    });
};
