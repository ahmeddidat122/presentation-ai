# AI Presentation Maker

## Overview
The AI Presentation Maker is a web application that leverages the OpenRouter API to generate formatted text for presentations based on user-provided prompts and documents. The application utilizes the `python-pptx` library to create downloadable PowerPoint presentation files.

## Project Structure
The project is organized into two main parts: the frontend and the backend.

### Frontend
The frontend is built using React and TypeScript. It includes components for user interaction, such as input forms and document uploaders.

- **`frontend/package.json`**: Configuration file for npm, listing dependencies and scripts.
- **`frontend/tsconfig.json`**: TypeScript configuration file specifying compiler options.
- **`frontend/public/index.html`**: Main HTML file serving as the entry point for the web app.
- **`frontend/src/index.tsx`**: Entry point for the React application.
- **`frontend/src/App.tsx`**: Main App component managing layout and routing.
- **`frontend/src/components/PromptForm.tsx`**: Component for user input of prompts.
- **`frontend/src/components/DocumentUploader.tsx`**: Component for uploading documents.
- **`frontend/src/components/PresentationPreview.tsx`**: Component for displaying the generated presentation preview.
- **`frontend/src/api/apiClient.ts`**: Functions for making API calls to the backend.
- **`frontend/src/styles/globals.css`**: Global CSS styles.

### Backend
The backend is built using Python and FastAPI. It handles API requests and interacts with the OpenRouter API.

- **`backend/pyproject.toml`**: Configuration file for the Python project.
- **`backend/requirements.txt`**: Lists Python dependencies required for the backend.
- **`backend/app/main.py`**: Entry point for the backend application.
- **`backend/app/api.py`**: Defines API endpoints for handling requests.
- **`backend/app/services/openrouter_client.py`**: Functions for interacting with the OpenRouter API.
- **`backend/app/services/pptx_generator.py`**: Functions for generating PowerPoint presentations.
- **`backend/app/models/schemas.py`**: Data models and schemas for validation.
- **`backend/app/utils/file_handling.py`**: Utility functions for file handling.

### Scripts and Docker
- **`scripts/start.sh`**: Shell script for starting the application.
- **`docker/Dockerfile.backend`**: Instructions for building the backend Docker image.
- **`docker/Dockerfile.frontend`**: Instructions for building the frontend Docker image.
- **`docker-compose.yml`**: Defines services for Docker orchestration.
- **`.env.example`**: Example environment variables for configuration.

## Setup Instructions
1. Clone the repository.
2. Navigate to the `frontend` directory and run `npm install` to install dependencies.
3. Navigate to the `backend` directory and run `pip install -r requirements.txt` to install Python dependencies.
4. Configure environment variables by copying `.env.example` to `.env` and updating the values.
5. Start the application using the provided `start.sh` script or by using Docker with `docker-compose up`.

## Usage
- Open the application in your web browser.
- Use the prompt form to enter your presentation topic.
- Upload any relevant documents.
- Click on the "Generate Presentation" button to create a preview.
- Download the generated PowerPoint presentation file.

## Contributing
Contributions are welcome! Please submit a pull request or open an issue for any enhancements or bug fixes.

## License
This project is licensed under the MIT License.