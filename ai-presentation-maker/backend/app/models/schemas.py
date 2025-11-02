from pydantic import BaseModel
from typing import List, Optional

class PresentationRequest(BaseModel):
    title: str
    prompts: List[str]
    documents: Optional[List[str]] = None

class Slide(BaseModel):
    title: str
    content: str

class PresentationResponse(BaseModel):
    slides: List[Slide]
    download_link: str