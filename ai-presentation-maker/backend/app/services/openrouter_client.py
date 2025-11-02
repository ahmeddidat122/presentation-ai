import os
import json
from typing import Optional, List, Dict
import aiohttp

try:
    import pdfplumber
    PDF_EXTRACTION_AVAILABLE = True
except ImportError:
    PDF_EXTRACTION_AVAILABLE = False
    print("Warning: pdfplumber not installed. PDF text extraction will not work. Install with: pip install pdfplumber")

class OpenRouterClient:
    def __init__(self, api_key: str):
        self.api_key = api_key
        self.base_url = "https://openrouter.ai/api/v1"

    def _extract_text_from_pdf(self, pdf_path: str) -> str:
        """
        Extract text from PDF with proper Unicode support for Bengali and other languages
        """
        if not PDF_EXTRACTION_AVAILABLE:
            print("pdfplumber not available, cannot extract text from PDF")
            return ""
        
        try:
            text_content = []
            with pdfplumber.open(pdf_path) as pdf:
                for page in pdf.pages:
                    text = page.extract_text()
                    if text:
                        text_content.append(text)
            return "\n\n".join(text_content)
        except Exception as e:
            print(f"Error extracting PDF text: {str(e)}")
            return ""

    async def generate_presentation_content(self, prompt: str, document_path: Optional[str] = None) -> Dict:
        """
        Generate presentation content using OpenRouter API
        """
        url = f"{self.base_url}/chat/completions"
        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
            "HTTP-Referer": "http://localhost:3000",  # Optional, for rankings
            "X-Title": "AI Presentation Maker"  # Optional, for rankings
        }

        # Build the prompt with document context if provided
        full_prompt = self._build_prompt(prompt, document_path)

        data = {
            "model": "openai/gpt-oss-20b:free",  # Using free model
            "messages": [
                {
                    "role": "system",
                    "content": "You are a helpful assistant that creates structured presentation content. Return your response as a JSON array of slides, where each slide has 'title' and 'content' fields. Support all languages including Bengali (বাংলা) and ensure proper Unicode encoding. Do not break or corrupt text in any language."
                },
                {
                    "role": "user",
                    "content": full_prompt
                }
            ]
        }

        async with aiohttp.ClientSession() as session:
            async with session.post(url, headers=headers, json=data) as response:
                response.raise_for_status()
                result = await response.json()
                return self.format_response(result)

    def _build_prompt(self, prompt: str, document_path: Optional[str] = None) -> str:
        """Build the full prompt with document context"""
        base_prompt = f"""Create a presentation based on the following request: {prompt}

Please structure your response as a JSON array of slides. Each slide should have:
- "title": A clear, concise title for the slide
- "content": The main content/bullet points for the slide

Important: Support all languages including Bengali (বাংলা) and maintain proper Unicode encoding. Do not break or corrupt text in any language.

Example format:
[
  {{"title": "Introduction", "content": "Welcome to the presentation\\n• Key point 1\\n• Key point 2"}},
  {{"title": "Main Topic", "content": "Details about the topic\\n• Point A\\n• Point B"}}
]
"""

        if document_path and os.path.exists(document_path):
            # Extract actual text from PDF with Unicode support
            document_text = self._extract_text_from_pdf(document_path)
            if document_text:
                # Include extracted text in prompt with proper encoding
                # Limit to 5000 chars to avoid token limits, but preserve Unicode
                document_preview = document_text[:5000]
                base_prompt += f"\n\nDocument Content (extracted from {os.path.basename(document_path)}):\n{document_preview}"
                if len(document_text) > 5000:
                    base_prompt += f"\n\n[Document truncated for length, total length: {len(document_text)} characters]"
                base_prompt += "\n\nUse the content from this document to create the presentation. Maintain all Unicode characters and language-specific formatting, especially for Bengali text."
            else:
                base_prompt += f"\n\nNote: A document was provided ({os.path.basename(document_path)}), but text extraction failed or the document is empty. Please proceed with the user's prompt."

        return base_prompt

    def format_response(self, response: Dict) -> List[Dict[str, str]]:
        """
        Process the response to extract formatted text for presentation
        """
        try:
            # Extract the content from OpenRouter response
            content = response.get("choices", [{}])[0].get("message", {}).get("content", "")

            # Try to parse as JSON with Unicode support
            try:
                slides = json.loads(content, ensure_ascii=False)
                if isinstance(slides, list):
                    return slides
            except json.JSONDecodeError:
                pass

            # Fallback: create a simple slide structure
            return [
                {
                    "title": "Generated Presentation",
                    "content": content
                }
            ]
        except Exception as e:
            # Return a default slide on error
            return [
                {
                    "title": "Error",
                    "content": f"Failed to generate presentation: {str(e)}"
                }
            ]


async def send_prompt_to_openrouter(prompt: str, document_path: Optional[str] = None) -> List[Dict[str, str]]:
    """
    Main function to send prompt to OpenRouter and get formatted presentation content
    """
    api_key = os.getenv("OPENROUTER_API_KEY")

    if not api_key:
        # Return a demo presentation if no API key is set
        return [
            {
                "title": "Demo Presentation",
                "content": f"This is a demo slide.\n\nYour prompt was: {prompt}\n\nTo use the OpenRouter API, please set the OPENROUTER_API_KEY environment variable."
            },
            {
                "title": "Getting Started",
                "content": "• Set up your OpenRouter API key\n• Create engaging presentations\n• Export to PowerPoint format"
            }
        ]

    client = OpenRouterClient(api_key)
    return await client.generate_presentation_content(prompt, document_path)