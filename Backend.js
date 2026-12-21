
        // Storage Keys
        const STORAGE_KEY_ITEMS = 'ims_professional_items_v1';
        const STORAGE_KEY_LOGS = 'ims_professional_logs_v1';

        // Seed Data (Only loaded on first visit)
        const DEFAULT_ITEMS = [
            { id: '1', sku: 'EL-1001', name: 'Ergonomic Wireless Keyboard', category: 'Electronics', supplier: 'LogiTech Corp', location: 'Aisle A · Bin 1', quantity: 42, reorderPoint: 15, unitCost: 68.50 },
            { id: '2', sku: 'EL-1002', name: '27" IPS 4K Studio Monitor', category: 'Electronics', supplier: 'Dell Commercial', location: 'Aisle A · Rack 4', quantity: 8, reorderPoint: 10, unitCost: 389.00 },
            { id: '3', sku: 'OF-2040', name: 'A4 Premium Copy Paper (Case)', category: 'Office Supplies', supplier: 'Staples Business', location: 'Aisle C · Floor', quantity: 115, reorderPoint: 25, unitCost: 34.00 },
            { id: '4', sku: 'HW-3012', name: 'Thermal Label Printer Rolls', category: 'Hardware', supplier: 'Zebra Supply', location: 'Aisle B · Bin 6', quantity: 0, reorderPoint: 20, unitCost: 14.25 },
            { id: '5', sku: 'PK-4008', name: 'Corrugated Shipping Boxes (M)', category: 'Packaging', supplier: 'Uline Packaging', location: 'Zone D · Pallet 2', quantity: 240, reorderPoint: 60, unitCost: 1.85 },
            { id: '6', sku: 'EL-1015', name: 'USB-C Docking Station Pro', category: 'Electronics', supplier: 'Anker Enterprise', location: 'Aisle A · Bin 3', quantity: 6, reorderPoint: 8, unitCost: 129.00 },
            { id: '7', sku: 'OF-2088', name: 'Heavy-Duty Aluminum Clipboard', category: 'Office Supplies', supplier: 'Global Office', location: 'Aisle C · Shelf 2', quantity: 34, reorderPoint: 10, unitCost: 18.75 }
        ];

        // App State
        let items = [];
        let logs = [];
        let currentSort = { key: 'sku', dir: 'asc' };
        let adjustMode = 'ADD';
        let categoryChartInstance = null;
        let statusChartInstance = null;

        // Initialize App
        document.addEventListener('DOMContentLoaded', () => {
            loadData();
            setupEventListeners();
            lucide.createIcons();
            refreshUI();
        });

        function loadData() {
            try {
                const storedItems = localStorage.getItem(STORAGE_KEY_ITEMS);
                const storedLogs = localStorage.getItem(STORAGE_KEY_LOGS);
                if (storedItems) {
                    items = JSON.parse(storedItems);
                } else {
                    items = [...DEFAULT_ITEMS];
                    saveItemsToStorage(false);
                }
                if (storedLogs) {
                    logs = JSON.parse(storedLogs);
                } else {
                    logs = [{ timestamp: new Date().toISOString(), action: 'SYSTEM', sku: 'ALL', details: 'Initialized Inventory Management System with sample catalog.' }];
                    localStorage.setItem(STORAGE_KEY_LOGS, JSON.stringify(logs));
                }
            } catch (e) {
                console.error('Storage load error:', e);
                items = [...DEFAULT_ITEMS];
            }
        }

        function saveItemsToStorage(updateBadge = true) {
            localStorage.setItem(STORAGE_KEY_ITEMS, JSON.stringify(items));
            localStorage.setItem(STORAGE_KEY_LOGS, JSON.stringify(logs));
            if (updateBadge) {
                const now = new Date();
                document.getElementById('lastSavedTime').textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            }
        }

        function addLog(action, sku, details) {
            logs.unshift({
                timestamp: new Date().toISOString(),
                action,
                sku,
                details
            });
            if (logs.length > 200) logs.pop();
        }

        function setupEventListeners() {
            // Navigation
            document.querySelectorAll('.nav-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    switchView(btn.dataset.view);
                    closeMobileSidebar();
                });
            });

            // Mobile menu
            document.getElementById('mobileMenuBtn').addEventListener('click', () => {
                document.getElementById('sidebar').classList.remove('-translate-x-full');
                document.getElementById('sidebarBackdrop').classList.remove('hidden');
            });
            document.getElementById('sidebarBackdrop').addEventListener('click', closeMobileSidebar);
        }

        function closeMobileSidebar() {
            document.getElementById('sidebar').classList.add('-translate-x-full');
            document.getElementById('sidebarBackdrop').classList.add('hidden');
        }

        function switchView(viewName) {
            const views = ['dashboard', 'inventory', 'alerts', 'history'];
            views.forEach(v => {
                document.getElementById(`view-${v}`).classList.toggle('hidden', v !== viewName);
            });

            document.querySelectorAll('.nav-btn').forEach(btn => {
                const isActive = btn.dataset.view === viewName;
                btn.classList.toggle('bg-slate-100', isActive);
                btn.classList.toggle('text-slate-900', isActive);
                btn.classList.toggle('text-slate-600', !isActive);
            });

            const meta = {
                dashboard: ['Overview', 'Real-time summary of stock valuation, movement, and replenishment needs.'],
                inventory: ['Inventory Catalog', 'Manage SKUs, unit pricing, locations, and real-time quantities.'],
                alerts: ['Stock Alerts', 'Items at or below reorder threshold requiring replenishment.'],
                history: ['Audit Log', 'Chronological record of inventory movements and administrative changes.']
            };
            document.getElementById('pageTitle').textContent = meta[viewName][0];
            document.getElementById('pageSubtitle').textContent = meta[viewName][1];

            if (viewName === 'dashboard') renderCharts();
            if (viewName === 'inventory') renderInventoryTable();
            if (viewName === 'alerts') renderAlertsTable();
            if (viewName === 'history') renderHistoryTable();
        }

        function getItemStatus(item) {
            if (item.quantity <= 0) return 'OUT_OF_STOCK';
            if (item.quantity <= item.reorderPoint) return 'LOW_STOCK';
            return 'IN_STOCK';
        }

        function refreshUI() {
            const totalValue = items.reduce((sum, i) => sum + (i.quantity * i.unitCost), 0);
            const totalUnits = items.reduce((sum, i) => sum + i.quantity, 0);
            const lowStockItems = items.filter(i => i.quantity > 0 && i.quantity <= i.reorderPoint);
            const outOfStockItems = items.filter(i => i.quantity <= 0);
            const alertTotal = lowStockItems.length + outOfStockItems.length;

            // KPIs
            document.getElementById('kpiTotalValue').textContent = formatCurrency(totalValue);
            document.getElementById('kpiTotalUnits').textContent = totalUnits.toLocaleString();
            document.getElementById('kpiTotalSkus').textContent = `Across ${items.length} active SKUs`;
            document.getElementById('kpiLowStock').textContent = lowStockItems.length;
            document.getElementById('kpiOutStock').textContent = outOfStockItems.length;

            // Sidebar Badges
            document.getElementById('sidebarItemCount').textContent = items.length;
            const alertBadge = document.getElementById('sidebarAlertCount');
            alertBadge.textContent = alertTotal;
            alertBadge.classList.toggle('hidden', alertTotal === 0);

            populateCategoryFilter();
            renderInventoryTable();
            renderAlertsTable();
            renderHistoryTable();
            renderDashboardLists();
            renderCharts();
            lucide.createIcons();
        }

        function populateCategoryFilter() {
            const select = document.getElementById('categoryFilter');
            const currentVal = select.value;
            const categories = [...new Set(items.map(i => i.category))].sort();
            select.innerHTML = '<option value="ALL">All Categories</option>' +
                categories.map(c => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
            if (categories.includes(currentVal)) select.value = currentVal;
        }

        function sortTable(key) {
            if (currentSort.key === key) {
                currentSort.dir = currentSort.dir === 'asc' ? 'desc' : 'asc';
            } else {
                currentSort.key = key;
                currentSort.dir = 'asc';
            }
            renderInventoryTable();
        }

        function resetFilters() {
            document.getElementById('searchInput').value = '';
            document.getElementById('categoryFilter').value = 'ALL';
            document.getElementById('statusFilter').value = 'ALL';
            renderInventoryTable();
        }

        function renderInventoryTable() {
            const query = document.getElementById('searchInput').value.trim().toLowerCase();
            const cat = document.getElementById('categoryFilter').value;
            const status = document.getElementById('statusFilter').value;

            let filtered = items.filter(item => {
                const matchesQuery = !query ||
                    item.sku.toLowerCase().includes(query) ||
                    item.name.toLowerCase().includes(query) ||
                    (item.supplier || '').toLowerCase().includes(query) ||
                    (item.location || '').toLowerCase().includes(query);
                const matchesCat = cat === 'ALL' || item.category === cat;
                const matchesStatus = status === 'ALL' || getItemStatus(item) === status;
                return matchesQuery && matchesCat && matchesStatus;
            });

            filtered.sort((a, b) => {
                let va = a[currentSort.key];
                let vb = b[currentSort.key];
                if (typeof va === 'string') va = va.toLowerCase();
                if (typeof vb === 'string') vb = vb.toLowerCase();
                if (va < vb) return currentSort.dir === 'asc' ? -1 : 1;
                if (va > vb) return currentSort.dir === 'asc' ? 1 : -1;
                return 0;
            });

            const tbody = document.getElementById('inventoryTableBody');
            const emptyState = document.getElementById('emptyTableState');
            document.getElementById('tableSummaryText').textContent = `Showing ${filtered.length} of ${items.length} items`;

            if (filtered.length === 0) {
                tbody.innerHTML = '';
                emptyState.classList.remove('hidden');
                return;
            }
            emptyState.classList.add('hidden');

            tbody.innerHTML = filtered.map(item => {
                const st = getItemStatus(item);
                const badge = st === 'IN_STOCK'
                    ? `<span class="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/70">In Stock</span>`
                    : st === 'LOW_STOCK'
                    ? `<span class="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-700 border border-amber-200/70">Low Stock</span>`
                    : `<span class="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-rose-50 text-rose-700 border border-rose-200/70">Out of Stock</span>`;

                return `
                    <tr class="hover:bg-slate-50/80 transition-colors">
                        <td class="py-3.5 px-4 font-mono text-xs font-medium text-slate-700 whitespace-nowrap">${escapeHtml(item.sku)}</td>
                        <td class="py-3.5 px-4">
                            <div class="font-medium text-slate-900">${escapeHtml(item.name)}</div>
                            <div class="text-xs text-slate-500">${escapeHtml(item.supplier || 'Unassigned Supplier')}</div>
                        </td>
                        <td class="py-3.5 px-4 text-xs text-slate-600 whitespace-nowrap">${escapeHtml(item.category)}</td>
                        <td class="py-3.5 px-4 text-xs text-slate-500 whitespace-nowrap">${escapeHtml(item.location || '—')}</td>
                        <td class="py-3.5 px-4 text-right font-semibold text-slate-900 whitespace-nowrap">${item.quantity.toLocaleString()}</td>
                        <td class="py-3.5 px-4 text-right text-slate-600 whitespace-nowrap">${formatCurrency(item.unitCost)}</td>
                        <td class="py-3.5 px-4 text-right font-medium text-slate-900 whitespace-nowrap">${formatCurrency(item.quantity * item.unitCost)}</td>
                        <td class="py-3.5 px-4 text-center whitespace-nowrap">${badge}</td>
                        <td class="py-3.5 px-4 text-right whitespace-nowrap">
                            <div class="inline-flex items-center gap-1">
                                <button onclick="openAdjustModal('${item.id}')" title="Adjust Stock" class="p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-200/60 transition-colors">
                                    <i data-lucide="arrow-up-down" class="w-4 h-4"></i>
                                </button>
                                <button onclick="openItemModal('${item.id}')" title="Edit Item" class="p-1.5 rounded-md text-slate-500 hover:text-brand-600 hover:bg-brand-50 transition-colors">
                                    <i data-lucide="pencil" class="w-4 h-4"></i>
                                </button>
                                <button onclick="confirmDelete('${item.id}')" title="Delete Item" class="p-1.5 rounded-md text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors">
                                    <i data-lucide="trash-2" class="w-4 h-4"></i>
                                </button>
                            </div>
                        </td>
                    </tr>
                `;
            }).join('');
            lucide.createIcons();
        }

        function renderAlertsTable() {
            const alerts = items.filter(i => i.quantity <= i.reorderPoint).sort((a, b) => a.quantity - b.quantity);
            const tbody = document.getElementById('alertsTableBody');
            const emptyState = document.getElementById('emptyAlertsState');

            if (alerts.length === 0) {
                tbody.innerHTML = '';
                emptyState.classList.remove('hidden');
                return;
            }
            emptyState.classList.add('hidden');

            tbody.innerHTML = alerts.map(item => {
                const isOut = item.quantity <= 0;
                return `
                    <tr class="hover:bg-slate-50/70">
                        <td class="py-3.5 px-5 font-mono text-xs text-slate-700">${escapeHtml(item.sku)}</td>
                        <td class="py-3.5 px-5 font-medium text-slate-900">${escapeHtml(item.name)}</td>
                        <td class="py-3.5 px-5 text-xs text-slate-500">${escapeHtml(item.supplier || '—')}</td>
                        <td class="py-3.5 px-5 text-right font-semibold ${isOut ? 'text-rose-600' : 'text-amber-600'}">${item.quantity}</td>
                        <td class="py-3.5 px-5 text-right text-slate-600">${item.reorderPoint}</td>
                        <td class="py-3.5 px-5 text-center">
                            <span class="inline-flex px-2 py-0.5 rounded-full text-[11px] font-medium ${isOut ? 'bg-rose-50 text-rose-700 border border-rose-200' : 'bg-amber-50 text-amber-700 border border-amber-200'}">
                                ${isOut ? 'Critical · Out' : 'Low Stock'}
                            </span>
                        </td>
                        <td class="py-3.5 px-5 text-right">
                            <button onclick="openAdjustModal('${item.id}')" class="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-900 text-white hover:bg-slate-800 transition-colors">Restock</button>
                        </td>
                    </tr>
                `;
            }).join('');
        }

        function renderHistoryTable() {
            const tbody = document.getElementById('historyTableBody');
            const emptyState = document.getElementById('emptyHistoryState');
            if (logs.length === 0) {
                tbody.innerHTML = '';
                emptyState.classList.remove('hidden');
                return;
            }
            emptyState.classList.add('hidden');

            tbody.innerHTML = logs.map(log => {
                const dateStr = new Date(log.timestamp).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
                return `
                    <tr class="hover:bg-slate-50/70">
                        <td class="py-3 px-5 text-xs text-slate-500 whitespace-nowrap">${dateStr}</td>
                        <td class="py-3 px-5 whitespace-nowrap">
                            <span class="inline-flex px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-100 text-slate-700">${escapeHtml(log.action)}</span>
                        </td>
                        <td class="py-3 px-5 font-mono text-xs text-slate-600 whitespace-nowrap">${escapeHtml(log.sku)}</td>
                        <td class="py-3 px-5 text-xs text-slate-700">${escapeHtml(log.details)}</td>
                    </tr>
                `;
            }).join('');
        }

        function renderDashboardLists() {
            const recentLogsEl = document.getElementById('dashboardRecentLogs');
            const topLogs = logs.slice(0, 5);
            recentLogsEl.innerHTML = topLogs.length ? topLogs.map(log => `
                <div class="py-2.5 flex items-start justify-between gap-3">
                    <div class="min-w-0">
                        <p class="text-xs font-medium text-slate-800 truncate">${escapeHtml(log.details)}</p>
                        <p class="text-[11px] text-slate-400 mt-0.5">${escapeHtml(log.sku)} · ${escapeHtml(log.action)}</p>
                    </div>
                    <span class="text-[11px] text-slate-400 whitespace-nowrap">${new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
            `).join('') : '<p class="text-xs text-slate-500 py-4">No recent activity.</p>';

            const alertsEl = document.getElementById('dashboardAlertsList');
            const critical = items.filter(i => i.quantity <= i.reorderPoint).sort((a, b) => a.quantity - b.quantity).slice(0, 5);
            alertsEl.innerHTML = critical.length ? critical.map(item => `
                <div class="py-2.5 flex items-center justify-between gap-3">
                    <div class="min-w-0">
                        <p class="text-xs font-medium text-slate-900 truncate">${escapeHtml(item.name)}</p>
                        <p class="text-[11px] text-slate-500">${escapeHtml(item.sku)} · Reorder at ${item.reorderPoint}</p>
                    </div>
                    <span class="text-xs font-semibold ${item.quantity === 0 ? 'text-rose-600' : 'text-amber-600'} whitespace-nowrap">${item.quantity} left</span>
                </div>
            `).join('') : '<p class="text-xs text-emerald-600 py-4 font-medium">All inventory levels are currently optimal.</p>';
        }

        function renderCharts() {
            const catTotals = {};
            items.forEach(item => {
                catTotals[item.category] = (catTotals[item.category] || 0) + (item.quantity * item.unitCost);
            });
            const labels = Object.keys(catTotals);
            const data = Object.values(catTotals);

            const ctx1 = document.getElementById('categoryValueChart');
            if (categoryChartInstance) categoryChartInstance.destroy();
            categoryChartInstance = new Chart(ctx1, {
                type: 'bar',
                data: {
                    labels,
                    datasets: [{
                        label: 'Valuation ($)',
                        data,
                        backgroundColor: '#1e293b',
                        borderRadius: 6,
                        maxBarThickness: 42
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                        y: {
                            beginAtZero: true,
                            grid: { color: '#f1f5f9' },
                            ticks: { font: { size: 11 }, callback: v => '$' + v.toLocaleString() }
                        },
                        x: {
                            grid: { display: false },
                            ticks: { font: { size: 11 } }
                        }
                    }
                }
            });

            const inStockCount = items.filter(i => i.quantity > i.reorderPoint).length;
            const lowStockCount = items.filter(i => i.quantity > 0 && i.quantity <= i.reorderPoint).length;
            const outStockCount = items.filter(i => i.quantity <= 0).length;

            const ctx2 = document.getElementById('stockStatusChart');
            if (statusChartInstance) statusChartInstance.destroy();
            statusChartInstance = new Chart(ctx2, {
                type: 'doughnut',
                data: {
                    labels: ['In Stock', 'Low Stock', 'Out of Stock'],
                    datasets: [{
                        data: [inStockCount, lowStockCount, outStockCount],
                        backgroundColor: ['#10b981', '#f59e0b', '#f43f5e'],
                        borderWidth: 0,
                        hoverOffset: 4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    cutout: '72%',
                    plugins: {
                        legend: {
                            position: 'bottom',
                            labels: { boxWidth: 10, padding: 14, font: { size: 11 } }
                        }
                    }
                }
            });
        }

        // ITEM MODAL CRUD
        function openItemModal(id = null) {
            const modal = document.getElementById('itemModal');
            document.getElementById('itemForm').reset();
            document.getElementById('editItemId').value = '';

            if (id) {
                const item = items.find(i => i.id === id);
                if (!item) return;
                document.getElementById('modalTitle').textContent = 'Edit Inventory Item';
                document.getElementById('editItemId').value = item.id;
                document.getElementById('fieldSku').value = item.sku;
                document.getElementById('fieldName').value = item.name;
                document.getElementById('fieldCategory').value = item.category;
                document.getElementById('fieldQty').value = item.quantity;
                document.getElementById('fieldReorder').value = item.reorderPoint;
                document.getElementById('fieldCost').value = item.unitCost;
                document.getElementById('fieldSupplier').value = item.supplier || '';
                document.getElementById('fieldLocation').value = item.location || '';
            } else {
                document.getElementById('modalTitle').textContent = 'Add New Inventory Item';
            }

            modal.classList.remove('hidden');
            modal.classList.add('flex');
        }

        function closeItemModal() {
            const modal = document.getElementById('itemModal');
            modal.classList.add('hidden');
            modal.classList.remove('flex');
        }

        function saveItem(e) {
            e.preventDefault();
            const id = document.getElementById('editItemId').value;
            const payload = {
                sku: document.getElementById('fieldSku').value.trim().toUpperCase(),
                name: document.getElementById('fieldName').value.trim(),
                category: document.getElementById('fieldCategory').value.trim(),
                quantity: parseInt(document.getElementById('fieldQty').value, 10) || 0,
                reorderPoint: parseInt(document.getElementById('fieldReorder').value, 10) || 0,
                unitCost: parseFloat(document.getElementById('fieldCost').value) || 0,
                supplier: document.getElementById('fieldSupplier').value.trim(),
                location: document.getElementById('fieldLocation').value.trim()
            };

            if (id) {
                const idx = items.findIndex(i => i.id === id);
                if (idx !== -1) {
                    items[idx] = { ...items[idx], ...payload };
                    addLog('UPDATED', payload.sku, `Updated details for ${payload.name}.`);
                    showToast('Item updated successfully');
                }
            } else {
                const newItem = { id: Date.now().toString(), ...payload };
                items.unshift(newItem);
                addLog('CREATED', payload.sku, `Added ${payload.quantity} units of ${payload.name}.`);
                showToast('New item added to inventory');
            }

            saveItemsToStorage();
            closeItemModal();
            refreshUI();
        }

        // ADJUST STOCK MODAL
        function openAdjustModal(id) {
            const item = items.find(i => i.id === id);
            if (!item) return;
            document.getElementById('adjustItemId').value = item.id;
            document.getElementById('adjustItemName').textContent = `${item.name} (${item.sku})`;
            document.getElementById('adjustCurrentStock').textContent = `Current stock: ${item.quantity} units`;
            document.getElementById('adjustAmount').value = 1;
            document.getElementById('adjustReason').value = '';
            setAdjustType('ADD');

            const modal = document.getElementById('adjustModal');
            modal.classList.remove('hidden');
            modal.classList.add('flex');
        }

        function closeAdjustModal() {
            const modal = document.getElementById('adjustModal');
            modal.classList.add('hidden');
            modal.classList.remove('flex');
        }

        function setAdjustType(type) {
            adjustMode = type;
            document.getElementById('adjAddBtn').classList.toggle('tab-active', type === 'ADD');
            document.getElementById('adjAddBtn').classList.toggle('text-slate-600', type !== 'ADD');
            document.getElementById('adjRemoveBtn').classList.toggle('tab-active', type === 'REMOVE');
            document.getElementById('adjRemoveBtn').classList.toggle('text-slate-600', type !== 'REMOVE');
        }

        function submitAdjustment(e) {
            e.preventDefault();
            const id = document.getElementById('adjustItemId').value;
            const amount = parseInt(document.getElementById('adjustAmount').value, 10) || 0;
            const reason = document.getElementById('adjustReason').value.trim();
            const item = items.find(i => i.id === id);
            if (!item || amount <= 0) return;

            if (adjustMode === 'ADD') {
                item.quantity += amount;
                addLog('STOCK IN', item.sku, `Added +${amount} units${reason ? ' (' + reason + ')' : ''}.`);
                showToast(`Added ${amount} units to ${item.sku}`);
            } else {
                item.quantity = Math.max(0, item.quantity - amount);
                addLog('STOCK OUT', item.sku, `Removed −${amount} units${reason ? ' (' + reason + ')' : ''}.`);
                showToast(`Removed ${amount} units from ${item.sku}`);
            }

            saveItemsToStorage();
            closeAdjustModal();
            refreshUI();
        }

        // CONFIRM DELETE
        let pendingConfirmAction = null;
        function confirmDelete(id) {
            const item = items.find(i => i.id === id);
            if (!item) return;
            document.getElementById('confirmTitle').textContent = 'Delete Inventory Item';
            document.getElementById('confirmMessage').textContent = `Are you sure you want to permanently remove "${item.name}" (${item.sku}) from your inventory?`;
            pendingConfirmAction = () => {
                items = items.filter(i => i.id !== id);
                addLog('DELETED', item.sku, `Removed ${item.name} from catalog.`);
                saveItemsToStorage();
                refreshUI();
                showToast('Item deleted');
            };
            const modal = document.getElementById('confirmModal');
            modal.classList.remove('hidden');
            modal.classList.add('flex');
        }

        function clearHistoryPrompt() {
            document.getElementById('confirmTitle').textContent = 'Clear Audit Log';
            document.getElementById('confirmMessage').textContent = 'This will permanently erase the local audit trail history. Your inventory items will not be affected.';
            pendingConfirmAction = () => {
                logs = [];
                saveItemsToStorage();
                refreshUI();
                showToast('Audit log cleared');
            };
            const modal = document.getElementById('confirmModal');
            modal.classList.remove('hidden');
            modal.classList.add('flex');
        }

        document.getElementById('confirmActionBtn').addEventListener('click', () => {
            if (pendingConfirmAction) pendingConfirmAction();
            closeConfirmModal();
        });

        function closeConfirmModal() {
            const modal = document.getElementById('confirmModal');
            modal.classList.add('hidden');
            modal.classList.remove('flex');
            pendingConfirmAction = null;
        }

        // MICROSOFT OFFICE COMPATIBLE EXPORTS (EXCEL .XLSX & CSV)
        function exportToExcel() {
            if (typeof XLSX === 'undefined') {
                showToast('Excel library unavailable offline. Exporting CSV instead.');
                exportToCSV();
                return;
            }
            const rows = items.map(item => ({
                'SKU': item.sku,
                'Item Name': item.name,
                'Category': item.category,
                'Supplier': item.supplier || '',
                'Storage Location': item.location || '',
                'Quantity': item.quantity,
                'Reorder Point': item.reorderPoint,
                'Unit Cost ($)': item.unitCost,
                'Total Value ($)': Number((item.quantity * item.unitCost).toFixed(2)),
                'Status': getItemStatus(item).replace(/_/g, ' ')
            }));

            const worksheet = XLSX.utils.json_to_sheet(rows);
            worksheet['!cols'] = [
                { wch: 12 }, { wch: 30 }, { wch: 18 }, { wch: 20 }, { wch: 18 },
                { wch: 10 }, { wch: 14 }, { wch: 14 }, { wch: 16 }, { wch: 14 }
            ];
            const workbook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, worksheet, 'Inventory Catalog');

            // Add Audit Log as a second Excel sheet
            const logRows = logs.map(l => ({
                'Timestamp': new Date(l.timestamp).toLocaleString(),
                'Action': l.action,
                'SKU': l.sku,
                'Details': l.details
            }));
            const logSheet = XLSX.utils.json_to_sheet(logRows);
            logSheet['!cols'] = [{ wch: 22 }, { wch: 14 }, { wch: 12 }, { wch: 48 }];
            XLSX.utils.book_append_sheet(workbook, logSheet, 'Audit Log');

            const dateStamp = new Date().toISOString().slice(0, 10);
            XLSX.writeFile(workbook, `Inventory_Management_System_${dateStamp}.xlsx`);
            showToast('Excel workbook (.xlsx) saved locally');
        }

        function exportAlertsToExcel() {
            const alerts = items.filter(i => i.quantity <= i.reorderPoint).map(item => ({
                'SKU': item.sku,
                'Item Name': item.name,
                'Supplier': item.supplier || '',
                'Current Stock': item.quantity,
                'Reorder Point': item.reorderPoint,
                'Suggested Order Qty': Math.max(1, (item.reorderPoint * 2) - item.quantity),
                'Unit Cost ($)': item.unitCost
            }));
            const ws = XLSX.utils.json_to_sheet(alerts);
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, 'Replenishment PO');
            XLSX.writeFile(wb, `Stock_Replenishment_${new Date().toISOString().slice(0, 10)}.xlsx`);
            showToast('Replenishment PO exported to Excel');
        }

        function exportToCSV() {
            const headers = ['SKU', 'Item Name', 'Category', 'Supplier', 'Location', 'Quantity', 'Reorder Point', 'Unit Cost', 'Total Value', 'Status'];
            const lines = [headers.join(',')];
            items.forEach(item => {
                const row = [
                    item.sku,
                    `"${(item.name || '').replace(/"/g, '""')}"`,
                    `"${(item.category || '').replace(/"/g, '""')}"`,
                    `"${(item.supplier || '').replace(/"/g, '""')}"`,
                    `"${(item.location || '').replace(/"/g, '""')}"`,
                    item.quantity,
                    item.reorderPoint,
                    item.unitCost.toFixed(2),
                    (item.quantity * item.unitCost).toFixed(2),
                    getItemStatus(item).replace(/_/g, ' ')
                ];
                lines.push(row.join(','));
            });
            const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `Inventory_Export_${new Date().toISOString().slice(0, 10)}.csv`;
            a.click();
            URL.revokeObjectURL(url);
            showToast('CSV file saved locally');
        }

        function triggerImport() {
            document.getElementById('importFileInput').click();
        }

        function handleFileImport(event) {
            const file = event.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = function(e) {
                try {
                    const data = new Uint8Array(e.target.result);
                    const workbook = XLSX.read(data, { type: 'array' });
                    const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
                    const rows = XLSX.utils.sheet_to_json(firstSheet);
                    let importedCount = 0;

                    rows.forEach(row => {
                        const sku = String(row['SKU'] || row['sku'] || '').trim().toUpperCase();
                        const name = String(row['Item Name'] || row['Name'] || row['name'] || '').trim();
                        if (!sku || !name) return;

                        const newItem = {
                            id: Date.now().toString() + Math.random().toString(36).slice(2, 6),
                            sku,
                            name,
                            category: String(row['Category'] || row['category'] || 'General').trim(),
                            supplier: String(row['Supplier'] || row['supplier'] || '').trim(),
                            location: String(row['Storage Location'] || row['Location'] || row['location'] || '').trim(),
                            quantity: parseInt(row['Quantity'] ?? row['quantity'] ?? 0, 10) || 0,
                            reorderPoint: parseInt(row['Reorder Point'] ?? row['reorderPoint'] ?? 5, 10) || 5,
                            unitCost: parseFloat(row['Unit Cost ($)'] ?? row['Unit Cost'] ?? row['unitCost'] ?? 0) || 0
                        };
                        const existingIdx = items.findIndex(i => i.sku === sku);
                        if (existingIdx !== -1) {
                            items[existingIdx] = { ...items[existingIdx], ...newItem, id: items[existingIdx].id };
                        } else {
                            items.unshift(newItem);
                        }
                        importedCount++;
                    });

                    if (importedCount > 0) {
                        addLog('IMPORT', 'BATCH', `Imported/updated ${importedCount} items from ${file.name}.`);
                        saveItemsToStorage();
                        refreshUI();
                        showToast(`Imported ${importedCount} records from ${file.name}`);
                    } else {
                        showToast('No valid SKU/Item Name columns found.');
                    }
                } catch (err) {
                    console.error(err);
                    showToast('Failed to parse file. Please use a valid .xlsx or .csv file.');
                }
                event.target.value = '';
            };
            reader.readAsArrayBuffer(file);
        }

        // UTILITIES
        function formatCurrency(val) {
            return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val || 0);
        }

        function escapeHtml(str) {
            return String(str || '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
        }

        let toastTimer = null;
        function showToast(msg) {
            const toast = document.getElementById('toast');
            document.getElementById('toastMessage').textContent = msg;
            toast.classList.remove('hidden');
            toast.classList.add('flex');
            clearTimeout(toastTimer);
            toastTimer = setTimeout(() => {
                toast.classList.add('hidden');
                toast.classList.remove('flex');
            }, 3000);
        }