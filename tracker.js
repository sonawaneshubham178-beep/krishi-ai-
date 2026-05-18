function initTracker() {
    // Form Inputs
    const form = document.getElementById('financial-form');
    const tYear = document.getElementById('t-year');
    const tIncome = document.getElementById('t-income');
    const tWorker = document.getElementById('t-worker');
    const tFertilizer = document.getElementById('t-fertilizer');
    const tOther = document.getElementById('t-other');

    // Live Preview
    const livePreview = document.getElementById('live-preview');
    const previewExp = document.getElementById('preview-exp');
    const previewNet = document.getElementById('preview-net');
    const submitBtn = document.getElementById('submit-btn');

    // Summary & History UI
    const overallNet = document.getElementById('overall-net');
    const overallIncome = document.getElementById('overall-income');
    const overallExpense = document.getElementById('overall-expense');

    const recordList = document.getElementById('record-list');
    const emptyHistory = document.getElementById('empty-history');
    const clearDataBtn = document.getElementById('clear-data-btn');

    // Load data from localStorage safely
    let records = [];
    try {
        const saved = localStorage.getItem('krishi_finance_annual');
        if (saved) {
            const parsed = JSON.parse(saved);
            records = Array.isArray(parsed) ? parsed : [];
        }
    } catch (e) {
        console.error("Error loading tracker data", e);
        records = [];
    }

    // Auto-migrate old transaction data if it exists
    try {
        const oldDataStr = localStorage.getItem('krishi_transactions');
        if (oldDataStr) {
            const oldData = JSON.parse(oldDataStr);
            if (Array.isArray(oldData) && oldData.length > 0) {
                let tInc = 0, tWorker = 0, tFert = 0, tOther = 0;
                oldData.forEach(tx => {
                    const amt = parseFloat(tx.amount) || 0;
                    if (tx.type === 'income') {
                        tInc += amt;
                    } else {
                        const cat = (tx.category || '').toLowerCase();
                        if (cat.includes('labor') || cat.includes('wage')) tWorker += amt;
                        else if (cat.includes('seed') || cat.includes('fertilizer')) tFert += amt;
                        else tOther += amt;
                    }
                });

                const totalExp = tWorker + tFert + tOther;
                records.push({
                    id: 'migrated-' + Date.now(),
                    year: 'Past Records (Migrated)',
                    income: tInc,
                    worker: tWorker,
                    fertilizer: tFert,
                    other: tOther,
                    totalExp: totalExp,
                    netProfit: tInc - totalExp
                });
                localStorage.setItem('krishi_finance_annual', JSON.stringify(records));
            }
            // Clear old data so we don't migrate again
            localStorage.removeItem('krishi_transactions');
        }
    } catch (e) {
        console.error("Error migrating old data", e);
    }
    // Utility: Format currency
    const formatRs = (val) => `₹${Number(val).toLocaleString('en-IN')}`;

    // Initialize UI
    renderRecords();
    updateSummary();

    // Live Calculation Logic
    function calculatePreview() {
        const income = parseFloat(tIncome.value) || 0;
        const worker = parseFloat(tWorker.value) || 0;
        const fert = parseFloat(tFertilizer.value) || 0;
        const other = parseFloat(tOther.value) || 0;

        const hasInput = tIncome.value || tWorker.value || tFertilizer.value || tOther.value;

        if (hasInput) {
            livePreview.style.display = 'block';
            const totalExp = worker + fert + other;
            const net = income - totalExp;

            previewExp.textContent = formatRs(totalExp);
            previewNet.textContent = formatRs(net);

            if (net < 0) {
                previewNet.style.color = '#ef4444';
            } else if (net > 0) {
                previewNet.style.color = 'var(--primary-green)';
            } else {
                previewNet.style.color = 'var(--text-main)';
            }
        } else {
            livePreview.style.display = 'none';
        }
    }

    // Attach listeners for live preview
    [tIncome, tWorker, tFertilizer, tOther].forEach(input => {
        if (input) input.addEventListener('input', calculatePreview);
    });

    // Handle Form Submit
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();

            const year = tYear.value.trim();
            const income = parseFloat(tIncome.value) || 0;
            const worker = parseFloat(tWorker.value) || 0;
            const fert = parseFloat(tFertilizer.value) || 0;
            const other = parseFloat(tOther.value) || 0;

            if (!year) return;

            const totalExp = worker + fert + other;
            const netProfit = income - totalExp;

            const newRecord = {
                id: Date.now().toString(),
                year: year,
                income: income,
                worker: worker,
                fertilizer: fert,
                other: other,
                totalExp: totalExp,
                netProfit: netProfit
            };

            records.unshift(newRecord);
            saveData();

            // Reset form
            form.reset();
            livePreview.style.display = 'none';

            // Update UI
            renderRecords();
            updateSummary();

            // Show subtle feedback
            const oldText = submitBtn.textContent;
            submitBtn.textContent = 'Saved!';
            setTimeout(() => {
                submitBtn.textContent = oldText;
            }, 1500);
        });
    }

    // Handle Delete Record
    window.deleteRecord = function (id) {
        if (confirm("Are you sure you want to delete this record?")) {
            records = records.filter(r => r.id !== id);
            saveData();
            renderRecords();
            updateSummary();
        }
    };

    // Clear All
    if (clearDataBtn) {
        clearDataBtn.addEventListener('click', () => {
            if (records.length === 0) return;
            if (confirm('Are you sure you want to delete ALL financial records?')) {
                records = [];
                saveData();
                renderRecords();
                updateSummary();
            }
        });
    }

    function renderRecords() {
        if (!recordList) return;
        recordList.innerHTML = '';

        if (records.length === 0) {
            emptyHistory.classList.remove('hidden');
        } else {
            emptyHistory.classList.add('hidden');

            records.forEach(r => {
                const isPositive = r.netProfit >= 0;
                const netClass = isPositive ? 'net-positive' : 'net-negative';
                const netSign = isPositive ? '+' : '';

                const card = document.createElement('div');
                card.className = 'record-card';
                card.innerHTML = `
                    <div class="record-header">
                        <div class="record-year">
                            <i class="fa-regular fa-calendar-check"></i> ${r.year}
                        </div>
                        <button class="delete-btn" onclick="deleteRecord('${r.id}')">
                            <i class="fa-solid fa-trash-can"></i>
                        </button>
                    </div>
                    <div class="record-body">
                        <div class="data-row">
                            <span>Total Income</span>
                            <span class="val-income">+${formatRs(r.income)}</span>
                        </div>
                        <div class="data-row">
                            <span>Total Expenses</span>
                            <span class="val-expense">-${formatRs(r.totalExp)}</span>
                        </div>
                        <div class="data-row sub-row">
                            <span>Worker Cost</span>
                            <span>${formatRs(r.worker)}</span>
                        </div>
                        <div class="data-row sub-row">
                            <span>Fertilizer/Seeds</span>
                            <span>${formatRs(r.fertilizer)}</span>
                        </div>
                        <div class="data-row sub-row">
                            <span>Other</span>
                            <span>${formatRs(r.other)}</span>
                        </div>
                    </div>
                    <div class="record-footer">
                        <span>Net Profit</span>
                        <span class="record-net ${netClass}">${netSign}${formatRs(r.netProfit)}</span>
                    </div>
                `;
                recordList.appendChild(card);
            });
        }
        triggerTranslate();
    }

    function updateSummary() {
        if (!overallIncome) return;
        let tIncome = 0;
        let tExpense = 0;

        records.forEach(r => {
            tIncome += r.income;
            tExpense += r.totalExp;
        });

        const net = tIncome - tExpense;

        overallIncome.textContent = formatRs(tIncome);
        overallExpense.textContent = formatRs(tExpense);
        overallNet.textContent = formatRs(net);

        if (net < 0) {
            overallNet.style.color = '#ffb0b0'; // Light red on dark bg
        } else if (net > 0) {
            overallNet.style.color = '#a8e6cf'; // Light green
        } else {
            overallNet.style.color = 'white';
        }
    }

    function saveData() {
        localStorage.setItem('krishi_finance_annual', JSON.stringify(records));
    }

    function triggerTranslate() {
        if (typeof window.applyTranslations === 'function') {
            window.applyTranslations(localStorage.getItem('krishi_lang') || 'en');
        }
    }
}

// Ensure the script runs regardless of when it's loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTracker);
} else {
    initTracker();
}


