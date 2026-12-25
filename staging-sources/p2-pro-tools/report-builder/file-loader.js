// File Loader Module
// Handles loading and parsing of various file formats (CSV, JSON, Excel, Text)

class FileLoader {
    constructor(dataManager) {
        this.dataManager = dataManager;
        this.supportedTypes = {
            'csv': 'text/csv',
            'json': 'application/json',
            'xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'xls': 'application/vnd.ms-excel',
            'txt': 'text/plain'
        };
    }

    // Trigger file input dialog
    triggerFileInput(callback) {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = Object.values(this.supportedTypes).join(',');
        input.style.display = 'none';

        input.onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
                this.importFile(file).then(result => {
                    if (callback) callback(result);
                }).catch(error => {
                    console.error('File import failed:', error);
                    if (callback) callback(null, error);
                });
            }
        };

        document.body.appendChild(input);
        input.click();
        document.body.removeChild(input);
    }

    // Import a file
    async importFile(file) {
        const extension = file.name.split('.').pop().toLowerCase();

        console.log(`Importing file: ${file.name} (${extension})`);

        try {
            let data = null;

            switch (extension) {
                case 'csv':
                    data = await this.readAsText(file);
                    return this.processCSV(data, file.name);

                case 'json':
                    data = await this.readAsText(file);
                    return this.processJSON(data, file.name);

                case 'txt':
                    data = await this.readAsText(file);
                    // Treat text as CSV for now, or just raw text
                    return this.processCSV(data, file.name);

                case 'xlsx':
                case 'xls':
                    // For Excel, we need a library like SheetJS (xlsx)
                    // If not available, we can't parse client-side easily without it
                    if (window.XLSX) {
                        data = await this.readAsArrayBuffer(file);
                        return this.processExcel(data, file.name);
                    } else {
                        throw new Error('Excel parser (SheetJS) not loaded. Please include xlsx.min.js');
                    }

                default:
                    throw new Error(`Unsupported file type: ${extension}`);
            }
        } catch (error) {
            console.error('Error processing file:', error);
            throw error;
        }
    }

    // Read file as text
    readAsText(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.onerror = (e) => reject(e);
            reader.readAsText(file);
        });
    }

    // Read file as ArrayBuffer
    readAsArrayBuffer(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.onerror = (e) => reject(e);
            reader.readAsArrayBuffer(file);
        });
    }

    // Process CSV content
    processCSV(text, filename) {
        const result = this.dataManager.parseCSV(text);
        const sourceId = `csv-${Date.now()}`;

        this.dataManager.addDataSource(sourceId, {
            name: filename,
            type: 'csv',
            data: result.rows,
            fields: result.headers,
            lastUpdated: new Date()
        });

        return { sourceId, count: result.rows.length };
    }

    // Process JSON content
    processJSON(text, filename) {
        try {
            const data = JSON.parse(text);
            const sourceId = `json-${Date.now()}`;
            const arrayData = Array.isArray(data) ? data : [data];
            const fields = arrayData.length > 0 ? Object.keys(arrayData[0]) : [];

            this.dataManager.addDataSource(sourceId, {
                name: filename,
                type: 'json',
                data: arrayData,
                fields: fields,
                lastUpdated: new Date()
            });

            return { sourceId, count: arrayData.length };
        } catch (error) {
            throw new Error('Invalid JSON format');
        }
    }

    // Process Excel content
    processExcel(buffer, filename) {
        const workbook = window.XLSX.read(buffer, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const data = window.XLSX.utils.sheet_to_json(worksheet);

        const sourceId = `excel-${Date.now()}`;
        const fields = data.length > 0 ? Object.keys(data[0]) : [];

        this.dataManager.addDataSource(sourceId, {
            name: filename,
            type: 'excel',
            data: data,
            fields: fields,
            lastUpdated: new Date()
        });

        return { sourceId, count: data.length };
    }
}

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = FileLoader;
}
