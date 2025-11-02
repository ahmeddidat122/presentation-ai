from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.dml.color import RGBColor
from typing import List, Dict
import os
from datetime import datetime

# Bengali-compatible fonts (in order of preference)
BENGALI_FONTS = [
    "Arial Unicode MS",  # Best Unicode support
    "Nirmala UI",       # Windows Bengali font
    "Vrinda",           # Windows Bengali font
    "Lohit Bengali",    # Linux Bengali font
    "Mukti Narrow",    # Alternative
    "Kalapi",          # Alternative
    "Calibri"          # Fallback (has some Bengali support)
]

def get_bengali_font():
    """
    Get the first available Bengali-compatible font.
    Arial Unicode MS is preferred for best Unicode support including Bengali.
    """
    # For now, use Arial Unicode MS or fallback to Calibri
    # In production, you might want to check font availability on the system
    return "Arial Unicode MS"  # Widely supports Bengali and other Unicode characters

def create_presentation(slides_content: List[Dict[str, str]], output_file: str) -> None:
    """
    Create a PowerPoint presentation from slide content with Unicode/Bengali support
    """
    presentation = Presentation()

    for slide_content in slides_content:
        # Using the title and content layout
        slide_layout = presentation.slide_layouts[1]
        slide = presentation.slides.add_slide(slide_layout)

        # Set title with Bengali font support
        title = slide.shapes.title
        title_text = slide_content.get('title', 'Untitled Slide')
        title.text = title_text
        
        # Set font for title to support Bengali
        title_frame = title.text_frame
        for paragraph in title_frame.paragraphs:
            paragraph.font.name = get_bengali_font()
            paragraph.font.size = Pt(44)
            paragraph.font.bold = True

        # Set content with Bengali font support
        content_placeholder = slide.placeholders[1]
        text_frame = content_placeholder.text_frame
        text_frame.clear()  # Clear default text
        text_frame.word_wrap = True  # Enable word wrap for proper text display

        # Add content with proper formatting
        content_text = slide_content.get('content', '')
        if content_text:
            # Split content by newlines and add as paragraphs
            lines = content_text.split('\n')
            for i, line in enumerate(lines):
                if line.strip():  # Only add non-empty lines
                    if i == 0:
                        p = text_frame.paragraphs[0]
                    else:
                        p = text_frame.add_paragraph()
                    p.text = line
                    p.level = 0
                    
                    # Set Bengali-compatible font for content
                    p.font.name = get_bengali_font()
                    p.font.size = Pt(18)

    presentation.save(output_file)

def generate_pptx_from_text(formatted_text: List[Dict[str, str]], output_dir: str) -> str:
    """
    Generate a PowerPoint file from formatted text

    Args:
        formatted_text: List of dictionaries with 'title' and 'content' keys
        output_dir: Directory to save the output file

    Returns:
        Path to the generated PowerPoint file
    """
    slides_content = []

    for item in formatted_text:
        slides_content.append({
            'title': item.get('title', 'Untitled Slide'),
            'content': item.get('content', '')
        })

    # Generate unique filename with timestamp
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    output_file = os.path.join(output_dir, f'presentation_{timestamp}.pptx')

    create_presentation(slides_content, output_file)

    return output_file

def generate_presentation(formatted_text: List[Dict[str, str]], output_dir: str) -> str:
    """
    Main function to generate presentation (alias for generate_pptx_from_text)
    This is the function called from api.py

    Args:
        formatted_text: List of dictionaries with 'title' and 'content' keys
        output_dir: Directory to save the output file

    Returns:
        Path to the generated PowerPoint file
    """
    return generate_pptx_from_text(formatted_text, output_dir)