import React, { useRef } from 'react';

interface DocumentUploaderProps {
    onFileUpload: (file: File) => void;
}

const DocumentUploader: React.FC<DocumentUploaderProps> = ({ onFileUpload }) => {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = event.target.files?.[0];
        if (selectedFile) {
            onFileUpload(selectedFile);
        }
    };

    const handleButtonClick = () => {
        fileInputRef.current?.click();
    };

    return (
        <div className="document-uploader">
            <h3>Upload Reference Document (Optional)</h3>
            <p className="helper-text">
                Upload a document to provide context for your presentation
            </p>
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept=".pdf,.doc,.docx,.txt"
                style={{ display: 'none' }}
            />
            <button
                type="button"
                onClick={handleButtonClick}
                className="upload-button"
            >
                📎 Choose File
            </button>
        </div>
    );
};

export default DocumentUploader;