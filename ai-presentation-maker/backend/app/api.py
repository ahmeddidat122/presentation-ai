from fastapi import APIRouter, UploadFile, File, HTTPException, Form
from fastapi.responses import FileResponse
from app.services.openrouter_client import send_prompt_to_openrouter
from app.services.pptx_generator import generate_presentation
from app.models.schemas import PresentationResponse
import os
from pathlib import Path
from typing import List, Dict, Any

router = APIRouter()

# Ensure temp and output directories exist
TEMP_DIR = Path("temp")
OUTPUT_DIR = Path("output")
DOCUMENTS_DIR = Path("documents")  # Directory for categorized PDF documents
TEMP_DIR.mkdir(exist_ok=True)
OUTPUT_DIR.mkdir(exist_ok=True)
DOCUMENTS_DIR.mkdir(exist_ok=True)

@router.post("/generate-presentation/")
async def create_presentation(
    prompt: str = Form(...),
    file: UploadFile = File(None),
    document_path: str = Form(None)
):
    """
    Generate a PowerPoint presentation from a prompt and optional document.
    Can use either an uploaded file or a document path from the library.
    """
    try:
        file_location = None

        # Priority: uploaded file > library document
        if file:
            # Save the uploaded file temporarily if provided
            file_location = TEMP_DIR / file.filename
            with open(file_location, "wb") as f:
                f.write(await file.read())
        elif document_path:
            # Use document from library
            full_path = (DOCUMENTS_DIR / document_path).resolve()
            # Security: Prevent path traversal attacks
            if not str(full_path).startswith(str(DOCUMENTS_DIR.resolve())):
                raise HTTPException(status_code=403, detail="Access denied")
            if not full_path.exists() or not full_path.is_file():
                raise HTTPException(status_code=404, detail="Document not found")
            file_location = full_path

        # Send the prompt and file to OpenRouter API
        formatted_text = await send_prompt_to_openrouter(prompt, str(file_location) if file_location else None)

        # Generate the PowerPoint presentation
        pptx_file_path = generate_presentation(formatted_text, str(OUTPUT_DIR))

        # Clean up the temporary file (only if it was uploaded, not from library)
        if file_location and file_location.exists() and file_location.parent == TEMP_DIR:
            os.remove(file_location)

        return FileResponse(
            pptx_file_path,
            media_type='application/vnd.openxmlformats-officedocument.presentationml.presentation',
            filename=os.path.basename(pptx_file_path)
        )
    except Exception as e:
        # Clean up temp file on error
        if file_location and Path(file_location).exists():
            os.remove(file_location)
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy"}

@router.get("/documents/list")
async def list_documents():
    """
    List all PDF documents organized in a directory tree structure.
    Returns a hierarchical structure of folders and PDF files.
    """
    try:
        def build_tree(path: Path, relative_path: str = "") -> Dict[str, Any]:
            """Recursively build directory tree structure"""
            tree = {
                "name": path.name if relative_path else "root",
                "type": "folder",
                "path": relative_path,
                "children": []
            }
            
            items = sorted(path.iterdir(), key=lambda x: (x.is_file(), x.name.lower()))
            
            for item in items:
                if item.is_dir():
                    # Skip hidden directories
                    if not item.name.startswith('.'):
                        child_relative = f"{relative_path}/{item.name}" if relative_path else item.name
                        tree["children"].append(build_tree(item, child_relative))
                elif item.is_file() and item.suffix.lower() == '.pdf':
                    # Only include PDF files
                    file_relative = f"{relative_path}/{item.name}" if relative_path else item.name
                    tree["children"].append({
                        "name": item.name,
                        "type": "file",
                        "path": file_relative,
                        "size": item.stat().st_size
                    })
            
            return tree
        
        if not DOCUMENTS_DIR.exists():
            return {
                "name": "root",
                "type": "folder",
                "path": "",
                "children": []
            }
        
        tree = build_tree(DOCUMENTS_DIR)
        return tree
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error listing documents: {str(e)}")

@router.get("/documents/get/{file_path:path}")
async def get_document(file_path: str):
    """
    Serve a PDF document from the documents directory.
    The file_path should be relative to the documents directory.
    """
    try:
        # Security: Prevent path traversal attacks
        full_path = (DOCUMENTS_DIR / file_path).resolve()
        if not str(full_path).startswith(str(DOCUMENTS_DIR.resolve())):
            raise HTTPException(status_code=403, detail="Access denied")
        
        if not full_path.exists():
            raise HTTPException(status_code=404, detail="Document not found")
        
        if not full_path.is_file():
            raise HTTPException(status_code=400, detail="Path is not a file")
        
        if full_path.suffix.lower() != '.pdf':
            raise HTTPException(status_code=400, detail="File is not a PDF")
        
        return FileResponse(
            full_path,
            media_type='application/pdf',
            filename=full_path.name
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retrieving document: {str(e)}")