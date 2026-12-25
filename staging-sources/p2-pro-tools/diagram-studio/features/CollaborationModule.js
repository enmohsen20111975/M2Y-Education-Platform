/**
 * Collaboration Module
 * Enables team collaboration with version control, comments, and sharing
 */

import { Utils } from '../core/Utils.js';

export class CollaborationModule {
    constructor(state) {
        this.state = state;
        this.versionHistory = [];
        this.comments = new Map();
        this.maxVersions = 50;
        this.currentVersion = 0;
    }

    /**
     * Create a snapshot of current diagram state
     */
    createSnapshot(description = '') {
        const snapshot = {
            version: ++this.currentVersion,
            timestamp: new Date().toISOString(),
            description,
            author: this.getCurrentUser(),
            state: {
                shapes: JSON.parse(JSON.stringify(this.state.shapes)),
                connections: JSON.parse(JSON.stringify(this.state.connections)),
                diagramType: this.state.diagramType,
                diagramName: this.state.diagramName
            },
            stats: {
                shapeCount: this.state.shapes.length,
                connectionCount: this.state.connections.length
            }
        };

        this.versionHistory.unshift(snapshot);
        
        // Limit version history
        if (this.versionHistory.length > this.maxVersions) {
            this.versionHistory = this.versionHistory.slice(0, this.maxVersions);
        }

        this.saveVersionHistory();
        Utils.notify(`Version ${snapshot.version} saved`, 'success');
        return snapshot;
    }

    /**
     * Restore to a specific version
     */
    restoreVersion(versionNumber) {
        const snapshot = this.versionHistory.find(v => v.version === versionNumber);
        
        if (!snapshot) {
            Utils.notify('Version not found', 'error');
            return false;
        }

        // Create backup before restoring
        this.createSnapshot('Auto-backup before restore');

        // Restore state
        this.state.shapes = JSON.parse(JSON.stringify(snapshot.state.shapes));
        this.state.connections = JSON.parse(JSON.stringify(snapshot.state.connections));
        this.state.diagramType = snapshot.state.diagramType;
        this.state.diagramName = snapshot.state.diagramName;

        Utils.notify(`Restored to version ${versionNumber}`, 'success');
        return true;
    }

    /**
     * Get version history
     */
    getVersionHistory() {
        return this.versionHistory.map(v => ({
            version: v.version,
            timestamp: v.timestamp,
            description: v.description,
            author: v.author,
            stats: v.stats
        }));
    }

    /**
     * Compare two versions
     */
    compareVersions(version1, version2) {
        const v1 = this.versionHistory.find(v => v.version === version1);
        const v2 = this.versionHistory.find(v => v.version === version2);

        if (!v1 || !v2) {
            Utils.notify('One or both versions not found', 'error');
            return null;
        }

        const diff = {
            shapes: {
                added: [],
                removed: [],
                modified: []
            },
            connections: {
                added: [],
                removed: [],
                modified: []
            }
        };

        // Compare shapes
        const v1ShapeIds = new Set(v1.state.shapes.map(s => s.id));
        const v2ShapeIds = new Set(v2.state.shapes.map(s => s.id));

        v2.state.shapes.forEach(shape => {
            if (!v1ShapeIds.has(shape.id)) {
                diff.shapes.added.push(shape);
            }
        });

        v1.state.shapes.forEach(shape => {
            if (!v2ShapeIds.has(shape.id)) {
                diff.shapes.removed.push(shape);
            } else {
                const v2Shape = v2.state.shapes.find(s => s.id === shape.id);
                if (JSON.stringify(shape) !== JSON.stringify(v2Shape)) {
                    diff.shapes.modified.push({ old: shape, new: v2Shape });
                }
            }
        });

        // Compare connections (similar logic)
        const v1ConnIds = new Set(v1.state.connections.map(c => c.id));
        const v2ConnIds = new Set(v2.state.connections.map(c => c.id));

        v2.state.connections.forEach(conn => {
            if (!v1ConnIds.has(conn.id)) {
                diff.connections.added.push(conn);
            }
        });

        v1.state.connections.forEach(conn => {
            if (!v2ConnIds.has(conn.id)) {
                diff.connections.removed.push(conn);
            }
        });

        return diff;
    }

    /**
     * Add comment to diagram or shape
     */
    addComment(text, shapeId = null, position = null) {
        const comment = {
            id: Utils.generateId(),
            text,
            author: this.getCurrentUser(),
            timestamp: new Date().toISOString(),
            shapeId,
            position,
            resolved: false,
            replies: []
        };

        const key = shapeId || 'diagram';
        if (!this.comments.has(key)) {
            this.comments.set(key, []);
        }
        this.comments.get(key).push(comment);

        this.saveComments();
        Utils.notify('Comment added', 'success');
        return comment;
    }

    /**
     * Reply to a comment
     */
    replyToComment(commentId, text) {
        let found = false;
        this.comments.forEach(commentList => {
            const comment = commentList.find(c => c.id === commentId);
            if (comment) {
                comment.replies.push({
                    id: Utils.generateId(),
                    text,
                    author: this.getCurrentUser(),
                    timestamp: new Date().toISOString()
                });
                found = true;
            }
        });

        if (found) {
            this.saveComments();
            Utils.notify('Reply added', 'success');
            return true;
        }
        return false;
    }

    /**
     * Resolve/unresolve comment
     */
    toggleCommentResolved(commentId) {
        let found = false;
        this.comments.forEach(commentList => {
            const comment = commentList.find(c => c.id === commentId);
            if (comment) {
                comment.resolved = !comment.resolved;
                found = true;
            }
        });

        if (found) {
            this.saveComments();
            return true;
        }
        return false;
    }

    /**
     * Get all comments
     */
    getAllComments(includeResolved = true) {
        const allComments = [];
        this.comments.forEach((commentList, key) => {
            commentList.forEach(comment => {
                if (includeResolved || !comment.resolved) {
                    allComments.push({
                        ...comment,
                        target: key === 'diagram' ? 'Diagram' : `Shape ${key}`
                    });
                }
            });
        });
        return allComments.sort((a, b) => 
            new Date(b.timestamp) - new Date(a.timestamp)
        );
    }

    /**
     * Export diagram with collaboration data
     */
    exportWithCollaboration(filename = 'diagram-collab.json') {
        const data = {
            diagram: {
                shapes: this.state.shapes,
                connections: this.state.connections,
                type: this.state.diagramType,
                name: this.state.diagramName
            },
            collaboration: {
                versions: this.versionHistory,
                comments: Array.from(this.comments.entries()),
                exportedBy: this.getCurrentUser(),
                exportedAt: new Date().toISOString()
            }
        };

        Utils.downloadFile(
            JSON.stringify(data, null, 2),
            filename,
            'application/json'
        );
        Utils.notify('Exported with collaboration data', 'success');
    }

    /**
     * Import diagram with collaboration data
     */
    importWithCollaboration(jsonData) {
        try {
            const data = JSON.parse(jsonData);
            
            // Restore diagram
            this.state.shapes = data.diagram.shapes;
            this.state.connections = data.diagram.connections;
            this.state.diagramType = data.diagram.type;
            this.state.diagramName = data.diagram.name;

            // Restore collaboration data
            if (data.collaboration) {
                this.versionHistory = data.collaboration.versions || [];
                this.comments = new Map(data.collaboration.comments || []);
            }

            this.saveVersionHistory();
            this.saveComments();
            
            Utils.notify('Imported with collaboration data', 'success');
            return true;
        } catch (e) {
            Utils.notify('Failed to import', 'error');
            return false;
        }
    }

    /**
     * Auto-save functionality
     */
    enableAutoSave(intervalMinutes = 5) {
        if (this.autoSaveInterval) {
            clearInterval(this.autoSaveInterval);
        }

        this.autoSaveInterval = setInterval(() => {
            this.createSnapshot('Auto-save');
        }, intervalMinutes * 60 * 1000);

        Utils.notify(`Auto-save enabled (every ${intervalMinutes} min)`, 'info');
    }

    /**
     * Disable auto-save
     */
    disableAutoSave() {
        if (this.autoSaveInterval) {
            clearInterval(this.autoSaveInterval);
            this.autoSaveInterval = null;
            Utils.notify('Auto-save disabled', 'info');
        }
    }

    /**
     * Generate change log
     */
    generateChangeLog(fromVersion, toVersion = null) {
        let versions = this.versionHistory;
        
        if (toVersion) {
            versions = versions.filter(v => 
                v.version >= fromVersion && v.version <= toVersion
            );
        } else {
            versions = versions.filter(v => v.version >= fromVersion);
        }

        const changeLog = versions.map(v => {
            const changes = [];
            
            if (v.description) {
                changes.push(v.description);
            }
            
            return {
                version: v.version,
                date: new Date(v.timestamp).toLocaleString(),
                author: v.author,
                changes: changes,
                stats: v.stats
            };
        });

        return changeLog;
    }

    /**
     * Export change log
     */
    exportChangeLog(fromVersion, toVersion = null) {
        const changeLog = this.generateChangeLog(fromVersion, toVersion);
        
        let markdown = '# Diagram Change Log\n\n';
        changeLog.forEach(log => {
            markdown += `## Version ${log.version}\n`;
            markdown += `**Date:** ${log.date}\n`;
            markdown += `**Author:** ${log.author}\n`;
            markdown += `**Shapes:** ${log.stats.shapeCount}, **Connections:** ${log.stats.connectionCount}\n\n`;
            
            if (log.changes.length > 0) {
                markdown += '**Changes:**\n';
                log.changes.forEach(change => {
                    markdown += `- ${change}\n`;
                });
            }
            markdown += '\n---\n\n';
        });

        Utils.downloadFile(markdown, 'changelog.md', 'text/markdown');
        Utils.notify('Change log exported', 'success');
    }

    /**
     * Get current user (can be extended with real authentication)
     */
    getCurrentUser() {
        return localStorage.getItem('diagramUser') || 'Anonymous';
    }

    /**
     * Set current user
     */
    setCurrentUser(username) {
        localStorage.setItem('diagramUser', username);
        Utils.notify(`User set to: ${username}`, 'success');
    }

    /**
     * Save version history to localStorage
     */
    saveVersionHistory() {
        try {
            localStorage.setItem('diagramVersions', JSON.stringify(this.versionHistory));
        } catch (e) {
            console.error('Failed to save version history:', e);
        }
    }

    /**
     * Load version history from localStorage
     */
    loadVersionHistory() {
        try {
            const saved = localStorage.getItem('diagramVersions');
            if (saved) {
                this.versionHistory = JSON.parse(saved);
                this.currentVersion = this.versionHistory.length > 0 
                    ? this.versionHistory[0].version 
                    : 0;
            }
        } catch (e) {
            console.error('Failed to load version history:', e);
        }
    }

    /**
     * Save comments to localStorage
     */
    saveComments() {
        try {
            const commentsArray = Array.from(this.comments.entries());
            localStorage.setItem('diagramComments', JSON.stringify(commentsArray));
        } catch (e) {
            console.error('Failed to save comments:', e);
        }
    }

    /**
     * Load comments from localStorage
     */
    loadComments() {
        try {
            const saved = localStorage.getItem('diagramComments');
            if (saved) {
                this.comments = new Map(JSON.parse(saved));
            }
        } catch (e) {
            console.error('Failed to load comments:', e);
        }
    }

    /**
     * Clear all collaboration data
     */
    clearAll() {
        this.versionHistory = [];
        this.comments.clear();
        this.currentVersion = 0;
        localStorage.removeItem('diagramVersions');
        localStorage.removeItem('diagramComments');
        Utils.notify('Collaboration data cleared', 'success');
    }
}
