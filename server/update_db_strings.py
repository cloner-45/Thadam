import os

server_dir = r"g:\Thadam\server"
target_string = "config.MONGO_URI || 'mongodb://localhost:27017/thadam'"
replacement_string = "config.MONGO_URI"

for filename in os.listdir(server_dir):
    if filename.endswith(".js"):
        file_path = os.path.join(server_dir, filename)
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                content = f.read()
            
            if target_string in content:
                new_content = content.replace(target_string, replacement_string)
                with open(file_path, 'w', encoding='utf-8') as f:
                    f.write(new_content)
                print(f"Updated {filename}")
        except Exception as e:
            print(f"Error processing {filename}: {e}")
