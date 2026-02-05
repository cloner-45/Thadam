import os

root_dir = r"g:\Thadam\client\src"
target_string = "http://localhost:5000"
replacement = ""

ignored_files = ["config.js"]

for subdir, dirs, files in os.walk(root_dir):
    for file in files:
        if file in ignored_files:
            continue
            
        filepath = os.path.join(subdir, file)
        
        try:
            with open(filepath, 'r', encoding='utf-8') as f:
                content = f.read()
            
            if target_string in content:
                new_content = content.replace(target_string, replacement)
                with open(filepath, 'w', encoding='utf-8') as f:
                    f.write(new_content)
                print(f"Updated: {filepath}")
        except Exception as e:
            print(f"Error reading {filepath}: {e}")
