import React, { useState } from 'react';
import PromptForm from './components/PromptForm';
import DocumentUploader from './components/DocumentUploader';
import DocumentLibrary from './components/DocumentLibrary';
import PresentationPreview from './components/PresentationPreview';
import { generatePresentation } from './api/apiClient';
import './styles/globals.css';

const App: React.FC = () => {
    const [file, setFile] = useState<File | null>(null);
    const [selectedDocumentPath, setSelectedDocumentPath] = useState<string | null>(null);
    const [selectedDocumentUrl, setSelectedDocumentUrl] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [presentationUrl, setPresentationUrl] = useState<string | null>(null);

    const handleFileUpload = (uploadedFile: File) => {
        setFile(uploadedFile);
        setSelectedDocumentPath(null); // Clear library selection when file is uploaded
        setSelectedDocumentUrl(null);
        setError(null);
    };

    const handleDocumentSelect = async (documentPath: string, documentUrl: string) => {
        try {
            setSelectedDocumentPath(documentPath);
            setSelectedDocumentUrl(documentUrl);
            setFile(null); // Clear uploaded file when library document is selected
            setError(null);

            // Fetch the PDF file from the static path and convert it to a File object
            const response = await fetch(documentUrl);
            if (!response.ok) {
                throw new Error(`Failed to load document: ${response.statusText}`);
            }
            const blob = await response.blob();
            const fileName = documentPath.split('/').pop() || 'document.pdf';
            const file = new File([blob], fileName, { type: 'application/pdf' });
            setFile(file);
        } catch (err: any) {
            setError(err.message || 'Failed to load document from library');
            console.error('Error loading document:', err);
        }
    };

    const handlePromptSubmit = async (prompt: string) => {
        setIsLoading(true);
        setError(null);
        setPresentationUrl(null);

        try {
            const blob = await generatePresentation(prompt, file, selectedDocumentPath);

            // Create a download URL for the presentation
            const url = window.URL.createObjectURL(blob);
            setPresentationUrl(url);

            // Automatically trigger download
            const link = document.createElement('a');
            link.href = url;
            link.download = `presentation_${Date.now()}.pptx`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

        } catch (err: any) {
            setError(err.response?.data?.detail || err.message || 'Failed to generate presentation');
            console.error('Error generating presentation:', err);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="app-container">
            <header>
                <h1>🎨 AI Presentation Maker</h1>
                <p>Create stunning presentations with AI assistance</p>
            </header>

            <main>
                <div className="upload-section">
                    <DocumentUploader onFileUpload={handleFileUpload} />
                    {file && <p className="file-info">Selected file: {file.name}</p>}
                </div>

                <div className="library-section">
                    <DocumentLibrary
                        onDocumentSelect={handleDocumentSelect}
                        selectedDocumentPath={selectedDocumentPath}
                    />
                    {selectedDocumentUrl && <p className="file-info">Selected from library: {selectedDocumentPath?.split('/').pop()}</p>}
                </div>

                <div className="prompt-section">
                    <PromptForm onSubmit={handlePromptSubmit} disabled={isLoading} />
                </div>

                {isLoading && (
                    <div className="loading">
                        <div className="spinner"></div>
                        <p>Generating your presentation...</p>
                    </div>
                )}

                {error && (
                    <div className="error">
                        <p>❌ {error}</p>
                    </div>
                )}

                {presentationUrl && (
                    <div className="success">
                        <p>✅ Presentation generated successfully!</p>
                        <a href={presentationUrl} download>Download again</a>
                    </div>
                )}

                <PresentationPreview />
            </main>
        </div>
    );
};

export default App;