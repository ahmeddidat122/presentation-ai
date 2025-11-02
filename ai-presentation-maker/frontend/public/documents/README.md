# Documents Library

This folder contains PDF documents organized in subfolders that can be used as reference documents for generating presentations.

## Folder Structure

```
documents/
├── manifest.json          # JSON file describing the folder structure
├── Business/              # Business-related documents
├── Science/               # Science-related documents
├── Education/             # Education-related documents
└── Technology/            # Technology-related documents
```

## How to Add Documents

1. **Place your PDF files** in the appropriate subfolder (e.g., `Business/`, `Science/`, etc.)
   - Example: `documents/Business/marketing-strategy.pdf`

2. **Update `manifest.json`** to include the new document:

   ```json
   {
     "name": "Business",
     "type": "folder",
     "path": "Business",
     "children": [
       {
         "name": "marketing-strategy.pdf",
         "type": "file",
         "path": "Business/marketing-strategy.pdf",
         "size": 1234567
       }
     ]
   }
   ```

   - `name`: The file or folder name
   - `type`: Either `"folder"` or `"file"`
   - `path`: The relative path from the `documents/` folder
   - `size`: File size in bytes (optional, but helpful)

3. **File size** (optional): To show file sizes in the UI, you can get the size by:
   - Right-clicking the file → Properties (Windows) or Get Info (Mac)
   - Or use: `ls -lh filename.pdf` (Linux/Mac) or `dir filename.pdf` (Windows)

## Example manifest.json

```json
{
  "name": "Documents Library",
  "type": "folder",
  "children": [
    {
      "name": "Business",
      "type": "folder",
      "path": "Business",
      "children": [
        {
          "name": "annual-report-2024.pdf",
          "type": "file",
          "path": "Business/annual-report-2024.pdf",
          "size": 2456789
        },
        {
          "name": "marketing-strategy.pdf",
          "type": "file",
          "path": "Business/marketing-strategy.pdf",
          "size": 1234567
        }
      ]
    },
    {
      "name": "Science",
      "type": "folder",
      "path": "Science",
      "children": [
        {
          "name": "research-paper.pdf",
          "type": "file",
          "path": "Science/research-paper.pdf",
          "size": 3456789
        }
      ]
    }
  ]
}
```

## Notes

- Only PDF files are supported
- Files are served as static assets from the `public/documents/` folder
- The manifest.json structure supports nested folders
- Folders can be expanded/collapsed in the UI

