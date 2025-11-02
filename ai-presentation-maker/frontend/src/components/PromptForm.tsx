import React, { useState } from 'react';

interface PromptFormProps {
    onSubmit: (prompt: string) => void;
    disabled?: boolean;
}

const PromptForm: React.FC<PromptFormProps> = ({ onSubmit, disabled = false }) => {
    const [prompt, setPrompt] = useState('');

    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        if (prompt.trim() && !disabled) {
            onSubmit(prompt);
            setPrompt('');
        }
    };

    return (
        <form onSubmit={handleSubmit} className="prompt-form">
            <div className="form-group">
                <label htmlFor="prompt">What would you like your presentation to be about?</label>
                <textarea
                    id="prompt"
                    value={prompt}
                    onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setPrompt(e.target.value)}
                    placeholder="E.g., Create a presentation about climate change with 5 slides covering causes, effects, and solutions..."
                    required
                    disabled={disabled}
                    rows={4}
                />
            </div>
            <button type="submit" disabled={disabled || !prompt.trim()}>
                {disabled ? 'Generating...' : 'Generate Presentation'}
            </button>
        </form>
    );
};

export default PromptForm;