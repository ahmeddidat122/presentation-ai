#!/bin/bash

# Navigate to the backend directory and start the backend server
cd backend/app
uvicorn main:app --host 0.0.0.0 --port 8000 &

# Navigate to the frontend directory and start the frontend application
cd ../../frontend
npm start