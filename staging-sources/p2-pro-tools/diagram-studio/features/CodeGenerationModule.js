/**
 * Code Generation Module
 * Generates code from diagrams for various programming languages and frameworks
 * Helps engineers translate visual designs into implementation
 */

import { Utils } from '../core/Utils.js';

export class CodeGenerationModule {
    constructor(state) {
        this.state = state;
        this.generators = this.initializeGenerators();
    }

    /**
     * Initialize code generators for different languages/frameworks
     */
    initializeGenerators() {
        return {
            python: this.generatePython.bind(this),
            javascript: this.generateJavaScript.bind(this),
            typescript: this.generateTypeScript.bind(this),
            java: this.generateJava.bind(this),
            sql: this.generateSQL.bind(this),
            terraform: this.generateTerraform.bind(this),
            docker: this.generateDockerCompose.bind(this),
            kubernetes: this.generateKubernetes.bind(this),
            mermaid: this.generateMermaid.bind(this),
            plantUML: this.generatePlantUML.bind(this)
        };
    }

    /**
     * Generate code based on diagram type and target language
     */
    generateCode(language = 'python', options = {}) {
        const generator = this.generators[language];
        
        if (!generator) {
            Utils.notify(`No generator for ${language}`, 'error');
            return null;
        }

        const code = generator(options);
        
        Utils.notify(`${language} code generated`, 'success');
        return code;
    }

    /**
     * Generate Python class structure from UML diagram
     */
    generatePython(options = {}) {
        const { useDataclasses = true, includeDocstrings = true } = options;
        
        let code = '';
        
        if (useDataclasses) {
            code += 'from dataclasses import dataclass\nfrom typing import List, Optional\n\n';
        }

        this.state.shapes.forEach(shape => {
            if (shape.type === 'class' || shape.type === 'rectangle') {
                const className = this.sanitizeName(shape.text || 'MyClass');
                
                if (useDataclasses) {
                    code += '@dataclass\n';
                }
                
                code += `class ${className}:\n`;
                
                if (includeDocstrings) {
                    code += `    """${className} class.\n    \n    Auto-generated from diagram.\n    """\n`;
                }
                
                // Add attributes based on connections
                const connections = this.state.connections.filter(c => c.from === shape.id);
                
                if (connections.length === 0) {
                    code += '    pass\n';
                } else {
                    connections.forEach(conn => {
                        const targetShape = this.state.shapes.find(s => s.id === conn.to);
                        if (targetShape) {
                            const attrName = this.sanitizeName(targetShape.text || 'attribute');
                            code += `    ${attrName}: Optional[str] = None\n`;
                        }
                    });
                    
                    if (!useDataclasses) {
                        code += '\n    def __init__(self):\n';
                        connections.forEach(conn => {
                            const targetShape = this.state.shapes.find(s => s.id === conn.to);
                            if (targetShape) {
                                const attrName = this.sanitizeName(targetShape.text || 'attribute');
                                code += `        self.${attrName} = None\n`;
                            }
                        });
                    }
                }
                
                code += '\n';
            }
        });

        return code;
    }

    /**
     * Generate JavaScript/Node.js code
     */
    generateJavaScript(options = {}) {
        const { useES6 = true, includeComments = true } = options;
        
        let code = '';
        
        if (includeComments) {
            code += '// Auto-generated from diagram\n\n';
        }

        this.state.shapes.forEach(shape => {
            if (shape.type === 'class' || shape.type === 'rectangle') {
                const className = this.sanitizeName(shape.text || 'MyClass');
                
                if (useES6) {
                    code += `class ${className} {\n`;
                    code += '    constructor() {\n';
                    
                    const connections = this.state.connections.filter(c => c.from === shape.id);
                    connections.forEach(conn => {
                        const targetShape = this.state.shapes.find(s => s.id === conn.to);
                        if (targetShape) {
                            const attrName = this.sanitizeName(targetShape.text || 'attribute');
                            code += `        this.${attrName} = null;\n`;
                        }
                    });
                    
                    code += '    }\n}\n\n';
                } else {
                    code += `function ${className}() {\n`;
                    
                    const connections = this.state.connections.filter(c => c.from === shape.id);
                    connections.forEach(conn => {
                        const targetShape = this.state.shapes.find(s => s.id === conn.to);
                        if (targetShape) {
                            const attrName = this.sanitizeName(targetShape.text || 'attribute');
                            code += `    this.${attrName} = null;\n`;
                        }
                    });
                    
                    code += '}\n\n';
                }
            }
        });

        return code;
    }

    /**
     * Generate TypeScript interfaces
     */
    generateTypeScript(options = {}) {
        const { useInterfaces = true, includeComments = true } = options;
        
        let code = '';
        
        if (includeComments) {
            code += '// Auto-generated TypeScript definitions\n\n';
        }

        this.state.shapes.forEach(shape => {
            if (shape.type === 'class' || shape.type === 'rectangle') {
                const name = this.sanitizeName(shape.text || 'MyInterface');
                
                if (useInterfaces) {
                    code += `interface ${name} {\n`;
                } else {
                    code += `type ${name} = {\n`;
                }
                
                const connections = this.state.connections.filter(c => c.from === shape.id);
                connections.forEach(conn => {
                    const targetShape = this.state.shapes.find(s => s.id === conn.to);
                    if (targetShape) {
                        const attrName = this.sanitizeName(targetShape.text || 'attribute');
                        code += `    ${attrName}?: string;\n`;
                    }
                });
                
                if (useInterfaces) {
                    code += '}\n\n';
                } else {
                    code += '};\n\n';
                }
            }
        });

        return code;
    }

    /**
     * Generate Java classes
     */
    generateJava(options = {}) {
        const { includeGetters = true, includeSetters = true } = options;
        
        let code = '';

        this.state.shapes.forEach(shape => {
            if (shape.type === 'class' || shape.type === 'rectangle') {
                const className = this.sanitizeName(shape.text || 'MyClass');
                
                code += `public class ${className} {\n`;
                
                // Fields
                const connections = this.state.connections.filter(c => c.from === shape.id);
                connections.forEach(conn => {
                    const targetShape = this.state.shapes.find(s => s.id === conn.to);
                    if (targetShape) {
                        const attrName = this.sanitizeName(targetShape.text || 'attribute');
                        code += `    private String ${attrName};\n`;
                    }
                });
                
                code += '\n';
                
                // Constructor
                code += `    public ${className}() {\n    }\n\n`;
                
                // Getters and Setters
                if (includeGetters || includeSetters) {
                    connections.forEach(conn => {
                        const targetShape = this.state.shapes.find(s => s.id === conn.to);
                        if (targetShape) {
                            const attrName = this.sanitizeName(targetShape.text || 'attribute');
                            const capitalized = attrName.charAt(0).toUpperCase() + attrName.slice(1);
                            
                            if (includeGetters) {
                                code += `    public String get${capitalized}() {\n`;
                                code += `        return ${attrName};\n    }\n\n`;
                            }
                            
                            if (includeSetters) {
                                code += `    public void set${capitalized}(String ${attrName}) {\n`;
                                code += `        this.${attrName} = ${attrName};\n    }\n\n`;
                            }
                        }
                    });
                }
                
                code += '}\n\n';
            }
        });

        return code;
    }

    /**
     * Generate SQL schema from ER diagram
     */
    generateSQL(options = {}) {
        const { dialect = 'mysql', includeForeignKeys = true } = options;
        
        let code = '-- Auto-generated SQL schema\n\n';

        this.state.shapes.forEach(shape => {
            if (shape.type === 'database' || shape.type === 'rectangle') {
                const tableName = this.sanitizeName(shape.text || 'my_table');
                
                code += `CREATE TABLE ${tableName} (\n`;
                code += `    id INT PRIMARY KEY AUTO_INCREMENT,\n`;
                
                const connections = this.state.connections.filter(c => c.from === shape.id);
                connections.forEach(conn => {
                    const targetShape = this.state.shapes.find(s => s.id === conn.to);
                    if (targetShape) {
                        const fieldName = this.sanitizeName(targetShape.text || 'field');
                        code += `    ${fieldName} VARCHAR(255),\n`;
                    }
                });
                
                code += '    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP\n';
                code += ');\n\n';
            }
        });

        if (includeForeignKeys) {
            code += '-- Foreign Key Constraints\n';
            this.state.connections.forEach(conn => {
                const fromShape = this.state.shapes.find(s => s.id === conn.from);
                const toShape = this.state.shapes.find(s => s.id === conn.to);
                
                if (fromShape && toShape) {
                    const fromTable = this.sanitizeName(fromShape.text || 'table1');
                    const toTable = this.sanitizeName(toShape.text || 'table2');
                    code += `-- ALTER TABLE ${fromTable} ADD FOREIGN KEY (${toTable}_id) REFERENCES ${toTable}(id);\n`;
                }
            });
        }

        return code;
    }

    /**
     * Generate Terraform infrastructure code
     */
    generateTerraform(options = {}) {
        const { provider = 'aws' } = options;
        
        let code = `# Auto-generated Terraform configuration\n\n`;
        code += `terraform {\n  required_providers {\n`;
        code += `    ${provider} = {\n      source = "hashicorp/${provider}"\n    }\n  }\n}\n\n`;

        this.state.shapes.forEach(shape => {
            const resourceName = this.sanitizeName(shape.text || 'resource');
            
            if (shape.type === 'rectangle' || shape.type === 'cloud') {
                code += `resource "${provider}_instance" "${resourceName}" {\n`;
                code += `  # Configuration for ${shape.text}\n`;
                code += `  # Add specific parameters here\n`;
                code += `}\n\n`;
            }
        });

        return code;
    }

    /**
     * Generate Docker Compose file
     */
    generateDockerCompose(options = {}) {
        let yaml = 'version: "3.8"\n\nservices:\n';

        this.state.shapes.forEach(shape => {
            const serviceName = this.sanitizeName(shape.text || 'service');
            
            yaml += `  ${serviceName}:\n`;
            yaml += `    image: ${serviceName}:latest\n`;
            
            if (shape.type === 'database') {
                yaml += `    environment:\n`;
                yaml += `      - POSTGRES_DB=mydb\n`;
                yaml += `    volumes:\n`;
                yaml += `      - ${serviceName}_data:/var/lib/postgresql/data\n`;
            }
            
            yaml += `    ports:\n`;
            yaml += `      - "8080:8080"\n`;
            yaml += '\n';
        });

        yaml += 'volumes:\n';
        this.state.shapes.forEach(shape => {
            if (shape.type === 'database') {
                const serviceName = this.sanitizeName(shape.text || 'service');
                yaml += `  ${serviceName}_data:\n`;
            }
        });

        return yaml;
    }

    /**
     * Generate Kubernetes manifests
     */
    generateKubernetes(options = {}) {
        let yaml = '# Auto-generated Kubernetes manifests\n\n';

        this.state.shapes.forEach((shape, index) => {
            const name = this.sanitizeName(shape.text || 'app');
            
            yaml += `---\napiVersion: apps/v1\nkind: Deployment\n`;
            yaml += `metadata:\n  name: ${name}\n`;
            yaml += `spec:\n  replicas: 2\n`;
            yaml += `  selector:\n    matchLabels:\n      app: ${name}\n`;
            yaml += `  template:\n    metadata:\n      labels:\n        app: ${name}\n`;
            yaml += `    spec:\n      containers:\n      - name: ${name}\n`;
            yaml += `        image: ${name}:latest\n`;
            yaml += `        ports:\n        - containerPort: 8080\n\n`;
            
            // Service
            yaml += `---\napiVersion: v1\nkind: Service\n`;
            yaml += `metadata:\n  name: ${name}-service\n`;
            yaml += `spec:\n  selector:\n    app: ${name}\n`;
            yaml += `  ports:\n  - port: 80\n    targetPort: 8080\n\n`;
        });

        return yaml;
    }

    /**
     * Generate Mermaid diagram syntax
     */
    generateMermaid(options = {}) {
        const { direction = 'TD' } = options;
        
        let mermaid = `graph ${direction}\n`;

        // Add nodes
        this.state.shapes.forEach((shape, index) => {
            const id = `N${index}`;
            const text = shape.text || 'Node';
            
            let nodeStr = '';
            switch (shape.type) {
                case 'diamond':
                    nodeStr = `${id}{${text}}`;
                    break;
                case 'circle':
                    nodeStr = `${id}((${text}))`;
                    break;
                case 'database':
                    nodeStr = `${id}[(${text})]`;
                    break;
                default:
                    nodeStr = `${id}[${text}]`;
            }
            
            mermaid += `    ${nodeStr}\n`;
        });

        // Add connections
        this.state.connections.forEach(conn => {
            const fromIndex = this.state.shapes.findIndex(s => s.id === conn.from);
            const toIndex = this.state.shapes.findIndex(s => s.id === conn.to);
            
            if (fromIndex >= 0 && toIndex >= 0) {
                const label = conn.label ? `|${conn.label}|` : '';
                mermaid += `    N${fromIndex} -->${label} N${toIndex}\n`;
            }
        });

        return mermaid;
    }

    /**
     * Generate PlantUML diagram
     */
    generatePlantUML(options = {}) {
        let uml = '@startuml\n\n';

        this.state.shapes.forEach(shape => {
            const name = this.sanitizeName(shape.text || 'Class');
            uml += `class ${name} {\n}\n\n`;
        });

        this.state.connections.forEach(conn => {
            const fromShape = this.state.shapes.find(s => s.id === conn.from);
            const toShape = this.state.shapes.find(s => s.id === conn.to);
            
            if (fromShape && toShape) {
                const from = this.sanitizeName(fromShape.text || 'A');
                const to = this.sanitizeName(toShape.text || 'B');
                uml += `${from} --> ${to}\n`;
            }
        });

        uml += '\n@enduml';
        return uml;
    }

    /**
     * Export generated code
     */
    exportCode(language, filename = null, options = {}) {
        const code = this.generateCode(language, options);
        
        if (!code) return;

        const extensions = {
            python: 'py',
            javascript: 'js',
            typescript: 'ts',
            java: 'java',
            sql: 'sql',
            terraform: 'tf',
            docker: 'yml',
            kubernetes: 'yaml',
            mermaid: 'mmd',
            plantUML: 'puml'
        };

        const ext = extensions[language] || 'txt';
        const defaultFilename = `generated.${ext}`;
        
        Utils.downloadFile(
            code,
            filename || defaultFilename,
            'text/plain'
        );

        Utils.notify(`Code exported as ${filename || defaultFilename}`, 'success');
    }

    /**
     * Sanitize name for code generation
     */
    sanitizeName(name) {
        return name
            .replace(/[^a-zA-Z0-9_]/g, '_')
            .replace(/^[0-9]/, '_$&')
            .replace(/_{2,}/g, '_')
            .replace(/^_|_$/g, '') || 'unnamed';
    }

    /**
     * Get available generators
     */
    getAvailableGenerators() {
        return Object.keys(this.generators).map(key => ({
            id: key,
            name: this.formatGeneratorName(key),
            description: this.getGeneratorDescription(key)
        }));
    }

    /**
     * Format generator name for display
     */
    formatGeneratorName(id) {
        const names = {
            python: 'Python Classes',
            javascript: 'JavaScript ES6',
            typescript: 'TypeScript Interfaces',
            java: 'Java Classes',
            sql: 'SQL Schema',
            terraform: 'Terraform IaC',
            docker: 'Docker Compose',
            kubernetes: 'Kubernetes Manifests',
            mermaid: 'Mermaid Diagram',
            plantUML: 'PlantUML Diagram'
        };
        return names[id] || id;
    }

    /**
     * Get generator description
     */
    getGeneratorDescription(id) {
        const descriptions = {
            python: 'Generate Python class structure with dataclasses',
            javascript: 'Generate ES6 class definitions',
            typescript: 'Generate TypeScript interfaces and types',
            java: 'Generate Java classes with getters/setters',
            sql: 'Generate SQL schema from ER diagram',
            terraform: 'Generate Terraform infrastructure code',
            docker: 'Generate Docker Compose configuration',
            kubernetes: 'Generate Kubernetes deployment manifests',
            mermaid: 'Export as Mermaid diagram syntax',
            plantUML: 'Export as PlantUML diagram'
        };
        return descriptions[id] || '';
    }
}
