import React, { useState, useEffect } from 'react';
import { DocumentNode } from '../api/apiClient';

interface DocumentLibraryProps {
    onDocumentSelect: (documentPath: string, documentUrl: string) => void;
    selectedDocumentPath: string | null;
}

interface TreeNodeProps {
    node: DocumentNode;
    level: number;
    onSelect: (path: string, url: string) => void;
    selectedPath: string | null;
}

const TreeNode: React.FC<TreeNodeProps> = ({ node, level, onSelect, selectedPath }) => {
    // Start with all folders collapsed by default
    const [isExpanded, setIsExpanded] = useState(false);
    const hasChildren = node.children && node.children.length > 0;
    const isSelected = selectedPath === node.path;
    const indent = level * 20;

    const handleFolderClick = (e?: React.MouseEvent) => {
        if (e) {
            e.stopPropagation();
        }
        // Toggle expansion for folders
        if (node.type === 'folder') {
            setIsExpanded(!isExpanded);
        }
    };

    const handleFileClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        // Only allow selection of files
        if (node.type === 'file') {
            const fileUrl = `/documents/${node.path}`;
            onSelect(node.path, fileUrl);
        }
    };

    const handleItemClick = (e: React.MouseEvent) => {
        if (node.type === 'file') {
            handleFileClick(e);
        } else if (node.type === 'folder') {
            handleFolderClick(e);
        }
    };

    const formatSize = (bytes?: number): string => {
        if (!bytes) return '';
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    };

    return (
        <div className="tree-node">
            <div
                className={`tree-item ${node.type} ${isSelected ? 'selected' : ''} ${hasChildren ? 'expandable' : ''}`}
                style={{ paddingLeft: `${indent + 10}px` }}
                onClick={handleItemClick}
            >
                {node.type === 'folder' && (
                    <span 
                        className="tree-expander"
                        onClick={(e) => {
                            e.stopPropagation();
                            handleFolderClick();
                        }}
                        title={isExpanded ? 'Collapse folder' : 'Expand folder'}
                    >
                        {hasChildren ? (isExpanded ? '▼' : '▶') : '•'}
                    </span>
                )}
                {node.type === 'file' && (
                    <span className="tree-expander-placeholder"></span>
                )}
                <span className="tree-icon">
                    {node.type === 'folder' ? (
                        isExpanded ? '📂' : '📁'
                    ) : (
                        '📄'
                    )}
                </span>
                <span className="tree-name">
                    {node.name}
                </span>
                {node.type === 'file' && node.size && (
                    <span className="tree-size">{formatSize(node.size)}</span>
                )}
            </div>
            {hasChildren && isExpanded && (
                <div className="tree-children">
                    {node.children!.map((child, index) => (
                        <TreeNode
                            key={`${child.path}-${index}`}
                            node={child}
                            level={level + 1}
                            onSelect={onSelect}
                            selectedPath={selectedPath}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

const DocumentLibrary: React.FC<DocumentLibraryProps> = ({
    onDocumentSelect,
    selectedDocumentPath,
}) => {
    const [tree, setTree] = useState<DocumentNode | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchDocuments = async () => {
            try {
                setLoading(true);
                setError(null);
                
                // Fetch the manifest.json from the public folder
                const response = await fetch('/documents/manifest.json');
                if (!response.ok) {
                    throw new Error(`Failed to load manifest: ${response.statusText}`);
                }
                
                const manifest = await response.json();
                setTree(manifest);
            } catch (err: any) {
                setError(err.message || 'Failed to load documents');
                console.error('Error loading documents:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchDocuments();
    }, []);

    const handleSelect = (path: string, url: string) => {
        onDocumentSelect(path, url);
    };

    return (
        <div className="document-library">
            <h3>Select from Document Library (Optional)</h3>
            <p className="helper-text">
                Choose a PDF document from the library as an alternative to uploading your own
            </p>
            
            {loading && (
                <div className="library-loading">
                    <div className="spinner-small"></div>
                    <span>Loading documents...</span>
                </div>
            )}

            {error && (
                <div className="library-error">
                    <p>⚠️ {error}</p>
                </div>
            )}

            {!loading && !error && tree && (
                <div className="tree-container">
                    {tree.children && tree.children.length > 0 ? (
                        <div className="tree-root">
                            {tree.children.map((child, index) => (
                                <TreeNode
                                    key={`${child.path}-${index}`}
                                    node={child}
                                    level={0}
                                    onSelect={handleSelect}
                                    selectedPath={selectedDocumentPath}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="library-empty">
                            <p>📚 No documents available in the library yet.</p>
                            <p className="empty-hint">
                                Add PDF files to the <code>public/documents/</code> folder and update <code>manifest.json</code> to see them here.
                            </p>
                        </div>
                    )}
                </div>
            )}

            {selectedDocumentPath && (
                <div className="selected-document-info">
                    <p>✓ Selected: <strong>{selectedDocumentPath.split('/').pop()}</strong></p>
                </div>
            )}
        </div>
    );
};

export default DocumentLibrary;
