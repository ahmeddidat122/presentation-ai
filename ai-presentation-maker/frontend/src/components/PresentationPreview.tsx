import React from 'react';

interface PresentationPreviewProps {
    title?: string;
    content?: string;
}

const PresentationPreview: React.FC<PresentationPreviewProps> = ({ title, content }) => {
    if (!title && !content) {
        return (
            <div className="presentation-preview">
                <h3>💡 How it works</h3>
                <div className="info-content">
                    <ol>
                        <li>Optionally upload a reference document for context</li>
                        <li>Describe the presentation you want to create</li>
                        <li>Click "Generate Presentation" and wait</li>
                        <li>Your PowerPoint file will download automatically</li>
                    </ol>
                    <p className="tip">
                        <strong>Tip:</strong> Be specific in your prompt for better results!
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="presentation-preview">
            <h2>{title}</h2>
            <div className="presentation-content">
                {content?.split('\n').map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                ))}
            </div>
        </div>
    );
};

export default PresentationPreview;