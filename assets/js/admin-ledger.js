(function () {
    const config = window.EXPENSE_PAGE_CONFIG;
    if (!config) return;

    const form = document.getElementById('expenseForm');
    const statusBox = document.getElementById('statusMessage');
    const submitButton = document.getElementById('submitBtn');
    const historyList = document.getElementById('historyList');
    const historyEmpty = document.getElementById('historyEmpty');
    const monthFilter = document.getElementById('monthFilter');
    const categoryFilter = document.getElementById('categoryFilter');
    const typeFilter = document.getElementById('typeFilter');
    const fileInput = document.getElementById('fileInput');
    const fileName = document.getElementById('fileNameDisplay');
    let records = [];
    let receipt = null;
    let currentView = 'ledger';
    let overviewPreset = 'thisYear';
    let monthlyChartInstance = null;
    const FUEL_CATEGORIES = new Set(['น้ำมัน', 'แก๊ส LPG']);

    function escapeHtml(value) {
        return String(value ?? '').replace(/[&<>'"]/g, char => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
        }[char]));
    }

    function localDateTimeValue(date = new Date()) {
        const shifted = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
        return shifted.toISOString().slice(0, 16);
    }

    function money(value) {
        return new Intl.NumberFormat('th-TH', {
            style: 'currency', currency: 'THB', minimumFractionDigits: 0, maximumFractionDigits: 2
        }).format(Number(value) || 0);
    }

    function showStatus(message, type = 'success') {
        statusBox.textContent = message;
        statusBox.className = `p-4 rounded-xl text-sm font-medium text-center ${
            type === 'success'
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                : 'bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300'
        }`;
    }

    function recordMonth(record) {
        const date = new Date(record.date || record.createdAt);
        if (Number.isNaN(date.getTime())) return '';
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    }

    function filteredRecords() {
        return records.filter(record => {
            if (monthFilter.value && recordMonth(record) !== monthFilter.value) return false;
            if (categoryFilter.value && record.category !== categoryFilter.value) return false;
            if (typeFilter && typeFilter.value && record.entryType !== typeFilter.value) return false;
            return true;
        });
    }

    function renderSummary() {
        const now = new Date();
        const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
        const monthRecords = records.filter(record => recordMonth(record) === thisMonth);
        const expenses = monthRecords.filter(record => record.entryType !== 'income')
            .reduce((sum, record) => sum + Number(record.amount || 0), 0);
        const income = monthRecords.filter(record => record.entryType === 'income')
            .reduce((sum, record) => sum + Number(record.amount || 0), 0);

        document.getElementById('summaryPrimary').textContent = money(expenses);
        document.getElementById('summaryCount').textContent = `${monthRecords.length} รายการ`;
        const secondary = document.getElementById('summarySecondary');
        if (config.expenseType === 'personal') {
            const catMap = {};
            monthRecords
                .filter(record => record.entryType !== 'income')
                .forEach(record => {
                    const cat = record.category || 'อื่น ๆ';
                    catMap[cat] = (catMap[cat] || 0) + Number(record.amount || 0);
                });
            let topCat = '—';
            let maxVal = 0;
            for (const [cat, val] of Object.entries(catMap)) {
                if (val > maxVal) {
                    maxVal = val;
                    topCat = cat;
                }
            }
            secondary.textContent = topCat;
        } else {
            const latestOdometer = records.map(item => Number(item.odometer || 0)).find(Boolean);
            secondary.textContent = latestOdometer ? `${latestOdometer.toLocaleString('th-TH')} km` : '—';
        }
    }

    let categoryChartInstance = null;

    function renderCategoryChart(visibleList) {
        const canvas = document.getElementById('expenseCategoryChart');
        if (!canvas || typeof Chart === 'undefined') return;

        const catMap = {};
        visibleList
            .filter(record => record.entryType !== 'income')
            .forEach(record => {
                const cat = record.category || 'อื่น ๆ';
                catMap[cat] = (catMap[cat] || 0) + Number(record.amount || 0);
            });

        const labels = Object.keys(catMap);
        const dataValues = Object.values(catMap);
        const noDataMsg = document.getElementById('noChartData');

        if (dataValues.length === 0 || dataValues.reduce((a, b) => a + b, 0) === 0) {
            canvas.classList.add('hidden');
            if (noDataMsg) noDataMsg.classList.remove('hidden');
            if (categoryChartInstance) {
                categoryChartInstance.destroy();
                categoryChartInstance = null;
            }
            return;
        }

        canvas.classList.remove('hidden');
        if (noDataMsg) noDataMsg.classList.add('hidden');

        if (categoryChartInstance) {
            categoryChartInstance.destroy();
        }

        const chartColors = [
            '#10B981', '#3B82F6', '#F59E0B', '#EF4444',
            '#8B5CF6', '#EC4899', '#06B6D4', '#64748B'
        ];

        categoryChartInstance = new Chart(canvas.getContext('2d'), {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    data: dataValues,
                    backgroundColor: chartColors.slice(0, labels.length),
                    borderWidth: 2,
                    borderColor: document.documentElement.classList.contains('dark') ? '#0f172a' : '#ffffff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            boxWidth: 12,
                            font: { family: "'Prompt', sans-serif", size: 12 }
                        }
                    }
                },
                cutout: '65%'
            }
        });
    }

    let currentPage = 1;
    let pageSize = 5;

    function renderPagination(totalItems, totalPages, startIndex, pageCount) {
        const paginationContainer = document.getElementById('historyPagination');
        if (!paginationContainer) return;

        if (totalItems <= 0) {
            paginationContainer.classList.add('hidden');
            return;
        }
        paginationContainer.classList.remove('hidden');

        const pageInfo = document.getElementById('pageInfoText');
        const pageNumber = document.getElementById('pageNumberText');
        const prevBtn = document.getElementById('prevPageBtn');
        const nextBtn = document.getElementById('nextPageBtn');
        const sizeSelect = document.getElementById('pageSizeSelect');

        if (sizeSelect && sizeSelect.value !== String(pageSize)) {
            sizeSelect.value = String(pageSize);
        }

        if (pageInfo) {
            if (pageSize === 'all') {
                pageInfo.textContent = `ทั้งหมด ${totalItems} รายการ`;
            } else {
                const end = Math.min(startIndex + pageCount, totalItems);
                pageInfo.textContent = `${startIndex + 1}-${end} จาก ${totalItems} รายการ`;
            }
        }

        if (pageNumber) {
            pageNumber.textContent = `หน้า ${currentPage} / ${totalPages}`;
        }

        if (prevBtn) {
            prevBtn.disabled = currentPage <= 1;
        }

        if (nextBtn) {
            nextBtn.disabled = currentPage >= totalPages;
        }
    }

    function renderHistory() {
        const visible = filteredRecords();
        historyEmpty.classList.toggle('hidden', visible.length !== 0);
        if (!document.getElementById('overviewView')) {
            renderCategoryChart(visible);
        }

        const totalItems = visible.length;
        const effectiveSize = pageSize === 'all' ? totalItems : Number(pageSize);
        const totalPages = Math.max(1, Math.ceil(totalItems / (effectiveSize || 1)));
        if (currentPage > totalPages) currentPage = totalPages;
        if (currentPage < 1) currentPage = 1;

        const startIndex = (currentPage - 1) * (effectiveSize || totalItems);
        const paginated = (pageSize === 'all') ? visible : visible.slice(startIndex, startIndex + effectiveSize);

        historyList.innerHTML = paginated.map(record => {
            const isIncome = record.entryType === 'income';
            const amountClass = isIncome ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-900 dark:text-white';
            const amountPrefix = isIncome ? '+' : '−';
            const details = [record.merchant, record.paymentMethod, record.note].filter(Boolean).map(escapeHtml).join(' · ');
            const vehicle = [
                record.odometer ? `${Number(record.odometer).toLocaleString('th-TH')} km` : '',
                record.liters ? `${record.liters} L` : ''
            ].filter(Boolean).join(' · ');
            return `
                <article class="flex gap-3.5 items-start p-3 sm:p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700 transition-colors">
                    <div class="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-900/30 flex items-center justify-center text-lg flex-none">${isIncome ? '💰' : config.icon}</div>
                    <div class="min-w-0 flex-1">
                        <div class="flex flex-wrap justify-between items-start gap-2">
                            <div>
                                <h3 class="font-bold text-sm text-slate-800 dark:text-white leading-snug">${escapeHtml(record.category)}</h3>
                                <p class="text-[11px] text-slate-400 mt-0.5">${new Date(record.date).toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' })}</p>
                            </div>
                            <strong class="text-sm ${amountClass}">${amountPrefix}${money(record.amount)}</strong>
                        </div>
                        ${details ? `<p class="text-xs text-slate-600 dark:text-slate-400 mt-1.5 break-words">${details}</p>` : ''}
                        ${vehicle ? `<p class="text-[11px] text-slate-500 mt-1">${escapeHtml(vehicle)}</p>` : ''}
                        <div class="flex items-center gap-3 mt-2 text-xs">
                            ${record.receiptUrl ? `<a class="text-brand-600 dark:text-brand-400 font-semibold hover:underline" href="${escapeHtml(record.receiptUrl)}" target="_blank" rel="noopener noreferrer">ดูใบเสร็จ</a>` : ''}
                            <button type="button" data-delete-id="${escapeHtml(record.id)}" class="text-red-500 hover:text-red-700 font-semibold transition-colors">ลบรายการ</button>
                        </div>
                    </div>
                </article>`;
        }).join('');

        renderPagination(totalItems, totalPages, startIndex, paginated.length);
    }

    function formatMonthLabel(ym) {
        if (!ym) return '—';
        const [y, m] = ym.split('-').map(Number);
        if (!y || !m) return ym;
        return new Date(y, m - 1, 1).toLocaleDateString('th-TH', { month: 'short', year: 'numeric' });
    }

    function computeMonthlyStats(list) {
        const map = {};
        list.filter(r => r.entryType !== 'income').forEach(r => {
            const ym = recordMonth(r);
            if (!ym) return;
            if (!map[ym]) {
                map[ym] = { month: ym, count: 0, fuel: 0, other: 0, total: 0, liters: 0, odometers: [] };
            }
            const amt = Number(r.amount || 0);
            const item = map[ym];
            item.count += 1;
            item.total += amt;
            if (FUEL_CATEGORIES.has(r.category)) {
                item.fuel += amt;
            } else {
                item.other += amt;
            }
            const liters = Number(r.liters || 0);
            if (liters > 0) item.liters += liters;
            const odo = Number(r.odometer || 0);
            if (odo > 0) item.odometers.push(odo);
        });

        return Object.values(map).map(item => {
            const distance = item.odometers.length >= 2
                ? Math.max(...item.odometers) - Math.min(...item.odometers)
                : null;
            const costPerKm = distance && distance > 0 ? item.total / distance : null;
            return { ...item, distance, costPerKm };
        });
    }

    function getOverviewRecords() {
        const now = new Date();
        const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
        const prevDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const lastMonth = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}`;
        const yearFilter = document.getElementById('overviewYearFilter');
        const selectedYear = yearFilter ? yearFilter.value : 'all';

        return records.filter(r => {
            const ym = recordMonth(r);
            if (!ym) return false;
            if (overviewPreset === 'thisMonth') return ym === thisMonth;
            if (overviewPreset === 'lastMonth') return ym === lastMonth;
            if (overviewPreset === 'thisYear') return ym.startsWith(`${now.getFullYear()}-`);
            if (selectedYear !== 'all') return ym.startsWith(`${selectedYear}-`);
            return true;
        });
    }

    function syncYearOptions() {
        const yearFilter = document.getElementById('overviewYearFilter');
        if (!yearFilter) return;
        const prevValue = yearFilter.value;
        const years = [...new Set(records.map(r => recordMonth(r).slice(0, 4)).filter(Boolean))].sort((a, b) => b.localeCompare(a));
        yearFilter.innerHTML = '<option value="all">ทุกปี</option>' +
            years.map(y => `<option value="${escapeHtml(y)}">ปี ${escapeHtml(y)}</option>`).join('');
        if (prevValue && years.includes(prevValue)) {
            yearFilter.value = prevValue;
        }
    }

    function updateOverviewPresetUI() {
        document.querySelectorAll('[data-ov-preset]').forEach(btn => {
            const active = btn.dataset.ovPreset === overviewPreset;
            btn.className = active
                ? 'px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 text-brand-600 dark:text-brand-400 shadow-sm transition'
                : 'px-2.5 py-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 transition';
        });
    }

    function renderMonthlyTrendChart(monthlyAsc) {
        const canvas = document.getElementById('monthlyTrendChart');
        const noData = document.getElementById('noMonthlyChartData');
        if (!canvas || typeof Chart === 'undefined') return;

        if (monthlyAsc.length === 0) {
            canvas.classList.add('hidden');
            if (noData) noData.classList.remove('hidden');
            if (monthlyChartInstance) {
                monthlyChartInstance.destroy();
                monthlyChartInstance = null;
            }
            return;
        }

        canvas.classList.remove('hidden');
        if (noData) noData.classList.add('hidden');
        if (monthlyChartInstance) monthlyChartInstance.destroy();

        const isDark = document.documentElement.classList.contains('dark');
        const tickColor = isDark ? '#94a3b8' : '#64748b';
        const gridColor = isDark ? 'rgba(148,163,184,0.12)' : 'rgba(15,23,42,0.06)';

        monthlyChartInstance = new Chart(canvas.getContext('2d'), {
            type: 'bar',
            data: {
                labels: monthlyAsc.map(m => formatMonthLabel(m.month)),
                datasets: [
                    {
                        label: 'เชื้อเพลิง',
                        data: monthlyAsc.map(m => m.fuel),
                        backgroundColor: '#3b82f6',
                        borderRadius: 6
                    },
                    {
                        label: 'ซ่อม/ภาษี/อื่น ๆ',
                        data: monthlyAsc.map(m => m.other),
                        backgroundColor: '#f59e0b',
                        borderRadius: 6
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: { stacked: true, ticks: { color: tickColor }, grid: { display: false } },
                    y: {
                        stacked: true,
                        ticks: {
                            color: tickColor,
                            callback: val => `฿${Number(val).toLocaleString('th-TH')}`
                        },
                        grid: { color: gridColor }
                    }
                },
                plugins: {
                    legend: { position: 'bottom', labels: { color: tickColor, boxWidth: 12 } }
                }
            }
        });
    }

    function renderOverview() {
        const overviewView = document.getElementById('overviewView');
        if (!overviewView) return;

        syncYearOptions();
        updateOverviewPresetUI();

        const scoped = getOverviewRecords().filter(r => r.entryType !== 'income');
        const monthlyAsc = computeMonthlyStats(scoped).sort((a, b) => a.month.localeCompare(b.month));
        const monthlyDesc = [...monthlyAsc].reverse();

        const totalAmount = scoped.reduce((sum, r) => sum + Number(r.amount || 0), 0);
        const monthCount = monthlyAsc.length || 1;
        const avgMonthly = scoped.length ? totalAmount / monthCount : 0;

        const allOdos = scoped.map(r => Number(r.odometer || 0)).filter(v => v > 0);
        const totalDist = allOdos.length >= 2 ? Math.max(...allOdos) - Math.min(...allOdos) : null;
        const costPerKm = totalDist && totalDist > 0 ? totalAmount / totalDist : null;

        const fuelRecords = scoped.filter(r => FUEL_CATEGORIES.has(r.category));
        const totalLiters = fuelRecords.reduce((sum, r) => sum + Number(r.liters || 0), 0);
        const fuelCostWithLiters = fuelRecords.filter(r => Number(r.liters || 0) > 0).reduce((sum, r) => sum + Number(r.amount || 0), 0);
        const avgPricePerLiter = totalLiters > 0 ? fuelCostWithLiters / totalLiters : null;

        document.getElementById('ovTotalAmount').textContent = money(totalAmount);
        document.getElementById('ovTotalSub').textContent = `${scoped.length} รายการ · ${monthlyAsc.length} เดือน`;
        document.getElementById('ovMonthlyAvg').textContent = money(avgMonthly);
        document.getElementById('ovMonthlyAvgSub').textContent = scoped.length ? `เฉลี่ยจาก ${monthlyAsc.length} เดือนที่มีข้อมูล` : 'ยังไม่มีข้อมูล';

        document.getElementById('ovDistanceAndCostPerKm').textContent = totalDist !== null
            ? `${totalDist.toLocaleString('th-TH')} km`
            : '—';
        document.getElementById('ovDistanceSub').textContent = costPerKm !== null
            ? `เฉลี่ย ${costPerKm.toFixed(2)} บาท/กม.`
            : 'ต้องมีเลขไมล์อย่างน้อย 2 ครั้ง';

        document.getElementById('ovFuelSummary').textContent = totalLiters > 0
            ? `${totalLiters.toLocaleString('th-TH', { maximumFractionDigits: 1 })} L`
            : '—';
        document.getElementById('ovFuelSub').textContent = avgPricePerLiter !== null
            ? `เฉลี่ย ${avgPricePerLiter.toFixed(2)} บาท/ลิตร`
            : 'ไม่มีข้อมูลจำนวนลิตร';

        const tbody = document.getElementById('monthlySummaryBody');
        const emptyTable = document.getElementById('monthlyTableEmpty');
        if (tbody) {
            emptyTable?.classList.toggle('hidden', monthlyDesc.length !== 0);
            tbody.innerHTML = monthlyDesc.map(m => `
                <tr data-jump-month="${escapeHtml(m.month)}" class="hover:bg-slate-50 dark:hover:bg-slate-800/60 cursor-pointer transition-colors">
                    <td class="py-2.5 pr-3 font-semibold text-brand-600 dark:text-brand-400">${escapeHtml(formatMonthLabel(m.month))}</td>
                    <td class="py-2.5 px-3 text-right text-slate-500">${m.count}</td>
                    <td class="py-2.5 px-3 text-right">${money(m.fuel)}</td>
                    <td class="py-2.5 px-3 text-right">${money(m.other)}</td>
                    <td class="py-2.5 px-3 text-right font-bold text-slate-900 dark:text-white">${money(m.total)}</td>
                    <td class="py-2.5 px-3 text-right text-slate-600 dark:text-slate-300">${m.distance !== null ? `${m.distance.toLocaleString('th-TH')} km` : '—'}</td>
                    <td class="py-2.5 pl-3 text-right text-slate-600 dark:text-slate-300">${m.costPerKm !== null ? m.costPerKm.toFixed(2) : '—'}</td>
                </tr>`).join('');
        }

        if (currentView === 'overview') {
            renderMonthlyTrendChart(monthlyAsc);
            renderCategoryChart(scoped);
        }
    }

    function switchView(viewName) {
        const ledgerView = document.getElementById('ledgerView');
        const overviewView = document.getElementById('overviewView');
        const tabLedger = document.getElementById('tabBtnLedger');
        const tabOverview = document.getElementById('tabBtnOverview');
        if (!ledgerView || !overviewView || !tabLedger || !tabOverview) return;

        currentView = viewName;
        const isOverview = viewName === 'overview';
        ledgerView.classList.toggle('hidden', isOverview);
        overviewView.classList.toggle('hidden', !isOverview);

        tabLedger.setAttribute('aria-selected', String(!isOverview));
        tabOverview.setAttribute('aria-selected', String(isOverview));
        const activeClass = 'px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-white dark:bg-slate-900 text-brand-600 dark:text-brand-400 shadow-sm transition';
        const inactiveClass = 'px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition';
        tabLedger.className = isOverview ? inactiveClass : activeClass;
        tabOverview.className = isOverview ? activeClass : inactiveClass;

        if (isOverview) {
            renderOverview();
        }
    }

    async function loadRecords() {
        historyList.innerHTML = '<p class="text-sm text-slate-500 text-center py-8">กำลังโหลดข้อมูล...</p>';
        try {
            const result = await AdminAPI.request('listExpenses', {
                token: AdminAPI.token(), expenseType: config.expenseType, limit: 1000
            });
            records = result.records || [];
            renderSummary();
            renderHistory();
            renderOverview();
        } catch (error) {
            showStatus(error.message, 'error');
            historyList.innerHTML = '';
        }
    }

    function collectPayload() {
        const value = id => document.getElementById(id)?.value || '';
        return {
            date: value('dateInput'),
            entryType: value('entryTypeInput') || 'expense',
            category: value('categoryInput'),
            amount: value('amountInput'),
            paymentMethod: value('paymentMethodInput'),
            merchant: value('merchantInput'),
            note: value('noteInput'),
            odometer: value('odometerInput'),
            liters: value('litersInput'),
            pricePerLiter: value('pricePerLiterInput'),
            filename: receipt?.name || '',
            mimeType: receipt?.type || '',
            fileData: receipt?.data || ''
        };
    }

    fileInput?.addEventListener('change', event => {
        const file = event.target.files[0];
        receipt = null;
        fileName.textContent = '';
        if (!file) return;
        if (file.size > 5 * 1024 * 1024) {
            showStatus('ไฟล์ใบเสร็จต้องมีขนาดไม่เกิน 5 MB', 'error');
            fileInput.value = '';
            return;
        }
        const reader = new FileReader();
        reader.onload = () => {
            receipt = { name: file.name, type: file.type, data: String(reader.result).split(',')[1] };
            fileName.textContent = `ไฟล์ที่เลือก: ${file.name}`;
        };
        reader.readAsDataURL(file);
    });

    form.addEventListener('submit', async event => {
        event.preventDefault();
        submitButton.disabled = true;
        submitButton.textContent = 'กำลังบันทึก...';
        try {
            await AdminAPI.request('createExpense', {
                token: AdminAPI.token(), expenseType: config.expenseType, record: collectPayload()
            });
            showStatus('บันทึกข้อมูลเรียบร้อยแล้ว');
            form.reset();
            document.getElementById('dateInput').value = localDateTimeValue();
            receipt = null;
            fileName.textContent = '';
            currentPage = 1;
            await loadRecords();
        } catch (error) {
            showStatus(error.message, 'error');
        } finally {
            submitButton.disabled = false;
            submitButton.textContent = 'บันทึกข้อมูล';
        }
    });

    historyList.addEventListener('click', async event => {
        const button = event.target.closest('[data-delete-id]');
        if (!button || !confirm('ต้องการลบรายการนี้หรือไม่?')) return;
        button.disabled = true;
        try {
            await AdminAPI.request('deleteExpense', {
                token: AdminAPI.token(), expenseType: config.expenseType, id: button.dataset.deleteId
            });
            records = records.filter(record => record.id !== button.dataset.deleteId);
            renderSummary();
            renderHistory();
            renderOverview();
        } catch (error) {
            showStatus(error.message, 'error');
            button.disabled = false;
        }
    });

    document.getElementById('prevPageBtn')?.addEventListener('click', () => {
        if (currentPage > 1) {
            currentPage--;
            renderHistory();
        }
    });

    document.getElementById('nextPageBtn')?.addEventListener('click', () => {
        const totalItems = filteredRecords().length;
        const effectiveSize = pageSize === 'all' ? totalItems : Number(pageSize);
        const totalPages = Math.ceil(totalItems / (effectiveSize || 1));
        if (currentPage < totalPages) {
            currentPage++;
            renderHistory();
        }
    });

    document.getElementById('pageSizeSelect')?.addEventListener('change', event => {
        pageSize = event.target.value;
        currentPage = 1;
        renderHistory();
    });

    [monthFilter, categoryFilter, typeFilter].filter(Boolean).forEach(element => element.addEventListener('change', () => {
        currentPage = 1;
        renderHistory();
    }));
    document.getElementById('tabBtnLedger')?.addEventListener('click', () => switchView('ledger'));
    document.getElementById('tabBtnOverview')?.addEventListener('click', () => switchView('overview'));
    document.querySelectorAll('[data-ov-preset]').forEach(btn => {
        btn.addEventListener('click', () => {
            overviewPreset = btn.dataset.ovPreset;
            const yearFilter = document.getElementById('overviewYearFilter');
            if (yearFilter) {
                yearFilter.value = overviewPreset === 'thisYear' ? String(new Date().getFullYear()) : 'all';
            }
            renderOverview();
        });
    });
    document.getElementById('overviewYearFilter')?.addEventListener('change', event => {
        const val = event.target.value;
        overviewPreset = val === String(new Date().getFullYear()) ? 'thisYear' : (val === 'all' ? 'all' : 'year');
        renderOverview();
    });
    document.getElementById('monthlySummaryBody')?.addEventListener('click', event => {
        const row = event.target.closest('[data-jump-month]');
        if (!row) return;
        monthFilter.value = row.dataset.jumpMonth;
        currentPage = 1;
        switchView('ledger');
        renderHistory();
    });

    document.getElementById('logoutBtn').addEventListener('click', () => AdminAPI.logout());
    document.getElementById('theme-toggle').addEventListener('click', () => {
        document.documentElement.classList.toggle('dark');
        localStorage.setItem('theme', document.documentElement.classList.contains('dark') ? 'dark' : 'light');
        if (currentView === 'overview') renderOverview();
    });

    (async function init() {
        document.getElementById('dateInput').value = localDateTimeValue();
        monthFilter.value = new Date().toISOString().slice(0, 7);
        if (await AdminAPI.requireSession()) {
            document.getElementById('pageLoading').classList.add('hidden');
            document.getElementById('pageContent').classList.remove('hidden');
            await loadRecords();
        }
    })();
})();
