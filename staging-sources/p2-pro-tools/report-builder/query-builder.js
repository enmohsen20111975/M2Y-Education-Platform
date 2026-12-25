// Query Builder Module
class QueryBuilder {
    constructor() {
        this.database = null;
        this.dataSources = [];
        this.currentQuery = '';
        this.queryResults = null;
        this.selectedTables = [];
        this.init();
    }

    init() {
        console.log('Initializing Query Builder...');
        this.setupEventListeners();
        this.loadDatabase();
    }

    setupEventListeners() {
        // Load database button
        const loadDbBtn = document.getElementById('load-database-btn');
        if (loadDbBtn) {
            loadDbBtn.addEventListener('click', () => this.loadDatabase());
        }

        // Execute query button
        const executeBtn = document.getElementById('execute-query-btn');
        if (executeBtn) {
            executeBtn.addEventListener('click', () => this.executeQuery());
        }

        // Format SQL button
        const formatBtn = document.getElementById('format-sql-btn');
        if (formatBtn) {
            formatBtn.addEventListener('click', () => this.formatSQL());
        }

        // Validate SQL button
        const validateBtn = document.getElementById('validate-sql-btn');
        if (validateBtn) {
            validateBtn.addEventListener('click', () => this.validateSQL());
        }

        // Clear query button
        const clearBtn = document.getElementById('clear-query-btn');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => this.clearQuery());
        }

        // Save query button
        const saveBtn = document.getElementById('save-btn');
        if (saveBtn) {
            saveBtn.addEventListener('click', () => this.saveQuery());
        }

        // Export buttons
        const exportSqlBtn = document.getElementById('export-sql-btn');
        if (exportSqlBtn) {
            exportSqlBtn.addEventListener('click', () => this.exportSQL());
        }

        const exportCsvBtn = document.getElementById('export-csv-btn');
        if (exportCsvBtn) {
            exportCsvBtn.addEventListener('click', () => this.exportCSV());
        }

        const exportJsonBtn = document.getElementById('export-json-btn');
        if (exportJsonBtn) {
            exportJsonBtn.addEventListener('click', () => this.exportJSON());
        }

        // SQL Editor auto-execute
        const sqlEditor = document.getElementById('sql-editor');
        const autoExecute = document.getElementById('auto-execute');
        if (sqlEditor && autoExecute) {
            sqlEditor.addEventListener('input', () => {
                if (autoExecute.checked) {
                    this.debounce(() => this.executeQuery(), 1000);
                }
            });
        }
    }

    async loadDatabase() {
        try {
            const dbManager = window.databaseManager;
            if (!dbManager) {
                this.showNotification('Database manager not initialized', 'error');
                return;
            }

            await dbManager.init();
            this.database = dbManager.db;

            // Get all data sources
            const dataSources = dbManager.getDataSources();
            this.dataSources = dataSources;

            this.renderDataSources(dataSources);
            this.showNotification(`Loaded ${dataSources.length} data sources`, 'success');
        } catch (error) {
            console.error('Failed to load database:', error);
            this.showNotification('Failed to load database: ' + error.message, 'error');
        }
    }

    renderDataSources(dataSources) {
        const container = document.getElementById('datasources-list');
        if (!container) return;

        let html = '<div style="margin-top: 10px;">';
        
        dataSources.forEach(source => {
            html += `
                <div style="margin-bottom: 15px; padding: 8px; background: #f9fafb; border-radius: 4px; border-left: 3px solid #3b82f6;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                        <span style="font-weight: 600; color: #1f2937; font-size: 13px;">
                            <i class="fas fa-table" style="color: #3b82f6; margin-right: 4px;"></i>
                            ${source.name}
                        </span>
                        <button onclick="queryBuilder.addTableToQuery('${source.name}')" 
                                style="padding: 3px 8px; background: #3b82f6; color: white; border: none; border-radius: 3px; cursor: pointer; font-size: 10px;">
                            <i class="fas fa-plus"></i> Add
                        </button>
                    </div>
                    <div style="font-size: 11px; color: #6b7280; margin-bottom: 4px;">
                        ${source.rowCount || 0} rows
                    </div>
                    <div style="display: flex; flex-wrap: wrap; gap: 4px; margin-top: 6px;">
                        ${(source.columns || []).slice(0, 5).map(col => 
                            `<span style="background: white; padding: 2px 6px; border-radius: 3px; font-size: 10px; color: #4b5563; border: 1px solid #e5e7eb;">${col}</span>`
                        ).join('')}
                        ${source.columns && source.columns.length > 5 ? `<span style="color: #9ca3af; font-size: 10px;">+${source.columns.length - 5} more</span>` : ''}
                    </div>
                </div>
            `;
        });

        html += '</div>';
        container.innerHTML = html;
    }

    addTableToQuery(tableName) {
        const source = this.dataSources.find(s => s.name === tableName);
        if (!source) return;

        const sqlEditor = document.getElementById('sql-editor');
        if (!sqlEditor) return;

        // Generate SELECT statement
        const columns = source.columns.slice(0, 10).join(', ');
        const query = `SELECT ${columns}\nFROM ${tableName}\nLIMIT 100;`;

        if (sqlEditor.value) {
            sqlEditor.value += '\n\n' + query;
        } else {
            sqlEditor.value = query;
        }

        this.showNotification(`Added ${tableName} to query`, 'success');
    }

    async executeQuery() {
        const sqlEditor = document.getElementById('sql-editor');
        if (!sqlEditor || !sqlEditor.value.trim()) {
            this.showNotification('Please enter a SQL query', 'warning');
            return;
        }

        if (!this.database) {
            this.showNotification('Database not loaded', 'error');
            return;
        }

        const query = sqlEditor.value.trim();
        const limit = parseInt(document.getElementById('query-limit')?.value) || 100;

        try {
            const startTime = performance.now();
            
            // Execute query
            const results = this.database.exec(query);
            
            const endTime = performance.now();
            const executionTime = (endTime - startTime).toFixed(2);

            if (results.length === 0) {
                this.renderResults(null);
                this.showNotification('Query executed successfully (0 rows)', 'success');
                this.updateQueryStats(0, executionTime);
                return;
            }

            const result = results[0];
            this.queryResults = result;
            
            this.renderResults(result);
            this.showNotification(`Query executed successfully (${result.values.length} rows)`, 'success');
            this.updateQueryStats(result.values.length, executionTime);

        } catch (error) {
            console.error('Query execution error:', error);
            this.showNotification('Query error: ' + error.message, 'error');
            this.renderResults(null);
        }
    }

    renderResults(result) {
        const container = document.getElementById('query-results');
        if (!container) return;

        if (!result || !result.values || result.values.length === 0) {
            container.innerHTML = '<p style="color: #9ca3af; font-size: 12px; text-align: center; padding: 40px;">No results</p>';
            return;
        }

        const columns = result.columns;
        const rows = result.values;

        let html = `
            <table style="width: 100%; border-collapse: collapse; font-size: 11px;">
                <thead>
                    <tr style="background: #f3f4f6; border-bottom: 2px solid #d1d5db;">
                        ${columns.map(col => `<th style="padding: 8px; text-align: left; font-weight: 600; color: #1f2937;">${col}</th>`).join('')}
                    </tr>
                </thead>
                <tbody>
                    ${rows.slice(0, 500).map((row, idx) => `
                        <tr style="border-bottom: 1px solid #e5e7eb; ${idx % 2 === 0 ? 'background: #f9fafb;' : ''}">
                            ${row.map(cell => `<td style="padding: 8px; color: #4b5563;">${cell !== null ? cell : '<span style="color: #9ca3af; font-style: italic;">NULL</span>'}</td>`).join('')}
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;

        if (rows.length > 500) {
            html += `<p style="text-align: center; padding: 10px; color: #f59e0b; font-size: 11px;"><i class="fas fa-info-circle"></i> Showing first 500 rows of ${rows.length}</p>`;
        }

        container.innerHTML = html;
    }

    updateQueryStats(rowCount, executionTime) {
        const statsContainer = document.getElementById('query-stats');
        const rowsCountEl = document.getElementById('rows-count');
        const queryStatusEl = document.getElementById('query-status');

        if (statsContainer) {
            statsContainer.innerHTML = `
                <i class="fas fa-check-circle" style="color: #10b981;"></i>
                Executed in ${executionTime}ms | ${rowCount} rows returned
            `;
        }

        if (rowsCountEl) {
            rowsCountEl.textContent = `Rows: ${rowCount}`;
        }

        if (queryStatusEl) {
            queryStatusEl.textContent = 'Query executed';
            setTimeout(() => {
                queryStatusEl.textContent = 'Ready';
            }, 3000);
        }
    }

    formatSQL() {
        const sqlEditor = document.getElementById('sql-editor');
        if (!sqlEditor || !sqlEditor.value.trim()) return;

        let sql = sqlEditor.value.trim();
        
        // Basic SQL formatting
        sql = sql
            .replace(/\bSELECT\b/gi, 'SELECT')
            .replace(/\bFROM\b/gi, '\nFROM')
            .replace(/\bWHERE\b/gi, '\nWHERE')
            .replace(/\bAND\b/gi, '\n  AND')
            .replace(/\bOR\b/gi, '\n  OR')
            .replace(/\bORDER BY\b/gi, '\nORDER BY')
            .replace(/\bGROUP BY\b/gi, '\nGROUP BY')
            .replace(/\bHAVING\b/gi, '\nHAVING')
            .replace(/\bLIMIT\b/gi, '\nLIMIT')
            .replace(/\bJOIN\b/gi, '\nJOIN')
            .replace(/\bLEFT JOIN\b/gi, '\nLEFT JOIN')
            .replace(/\bRIGHT JOIN\b/gi, '\nRIGHT JOIN')
            .replace(/\bINNER JOIN\b/gi, '\nINNER JOIN')
            .replace(/\bON\b/gi, '\n  ON');

        sqlEditor.value = sql;
        this.showNotification('SQL formatted', 'success');
    }

    validateSQL() {
        const sqlEditor = document.getElementById('sql-editor');
        if (!sqlEditor || !sqlEditor.value.trim()) {
            this.showNotification('No query to validate', 'warning');
            return;
        }

        const query = sqlEditor.value.trim();

        // Basic validation
        if (!query.toUpperCase().startsWith('SELECT') && 
            !query.toUpperCase().startsWith('INSERT') && 
            !query.toUpperCase().startsWith('UPDATE') && 
            !query.toUpperCase().startsWith('DELETE')) {
            this.showNotification('Query must start with SELECT, INSERT, UPDATE, or DELETE', 'error');
            return;
        }

        this.showNotification('SQL syntax appears valid', 'success');
    }

    clearQuery() {
        const sqlEditor = document.getElementById('sql-editor');
        const resultsContainer = document.getElementById('query-results');
        const statsContainer = document.getElementById('query-stats');

        if (sqlEditor) sqlEditor.value = '';
        if (resultsContainer) {
            resultsContainer.innerHTML = '<p style="color: #9ca3af; font-size: 12px; text-align: center; padding: 40px;">Execute a query to see results</p>';
        }
        if (statsContainer) statsContainer.innerHTML = '';

        this.queryResults = null;
        this.showNotification('Query cleared', 'info');
    }

    saveQuery() {
        const sqlEditor = document.getElementById('sql-editor');
        const queryName = document.getElementById('query-name');
        const queryDesc = document.getElementById('query-description');

        if (!sqlEditor || !sqlEditor.value.trim()) {
            this.showNotification('No query to save', 'warning');
            return;
        }

        const queryData = {
            name: queryName?.value || 'Untitled Query',
            description: queryDesc?.value || '',
            sql: sqlEditor.value,
            timestamp: new Date().toISOString()
        };

        // Save to localStorage
        const savedQueries = JSON.parse(localStorage.getItem('savedQueries') || '[]');
        savedQueries.push(queryData);
        localStorage.setItem('savedQueries', JSON.stringify(savedQueries));

        this.showNotification('Query saved successfully', 'success');
    }

    exportSQL() {
        const sqlEditor = document.getElementById('sql-editor');
        if (!sqlEditor || !sqlEditor.value.trim()) {
            this.showNotification('No query to export', 'warning');
            return;
        }

        const queryName = document.getElementById('query-name')?.value || 'query';
        const blob = new Blob([sqlEditor.value], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${queryName}.sql`;
        a.click();
        URL.revokeObjectURL(url);

        this.showNotification('Query exported as SQL', 'success');
    }

    exportCSV() {
        if (!this.queryResults || !this.queryResults.values.length) {
            this.showNotification('No results to export', 'warning');
            return;
        }

        const columns = this.queryResults.columns;
        const rows = this.queryResults.values;

        let csv = columns.join(',') + '\n';
        rows.forEach(row => {
            csv += row.map(cell => {
                const value = cell !== null ? String(cell) : '';
                return value.includes(',') ? `"${value}"` : value;
            }).join(',') + '\n';
        });

        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'query_results.csv';
        a.click();
        URL.revokeObjectURL(url);

        this.showNotification('Results exported as CSV', 'success');
    }

    exportJSON() {
        if (!this.queryResults || !this.queryResults.values.length) {
            this.showNotification('No results to export', 'warning');
            return;
        }

        const columns = this.queryResults.columns;
        const rows = this.queryResults.values;

        const jsonData = rows.map(row => {
            const obj = {};
            columns.forEach((col, idx) => {
                obj[col] = row[idx];
            });
            return obj;
        });

        const blob = new Blob([JSON.stringify(jsonData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'query_results.json';
        a.click();
        URL.revokeObjectURL(url);

        this.showNotification('Results exported as JSON', 'success');
    }

    showNotification(message, type = 'info') {
        if (window.dashboardBuilder) {
            window.dashboardBuilder.addDebugNotification(message, type);
        } else {
            console.log(`[${type.toUpperCase()}] ${message}`);
        }
    }

    debounce(func, wait) {
        clearTimeout(this.debounceTimer);
        this.debounceTimer = setTimeout(func, wait);
    }
}

// Initialize Query Builder when DOM is ready
if (window.APP_MODE === 'query') {
    document.addEventListener('DOMContentLoaded', () => {
        window.queryBuilder = new QueryBuilder();
    });
}
