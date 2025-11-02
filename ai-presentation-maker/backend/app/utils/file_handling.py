def save_uploaded_file(uploaded_file, destination):
    with open(destination, "wb") as f:
        f.write(uploaded_file.read())

def load_file(file_path):
    with open(file_path, "r", encoding="utf-8") as f:
        return f.read()

def create_downloadable_file(content, file_name):
    with open(file_name, "w", encoding="utf-8") as f:
        f.write(content)
    return file_name