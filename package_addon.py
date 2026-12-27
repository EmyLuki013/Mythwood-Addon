import os
import zipfile
import time

def zip_folder_contents(folder_path, zip_handle):
    """Adiciona o CONTEÚDO da pasta ao arquivo zip (sem a pasta pai)"""
    for root, dirs, files in os.walk(folder_path):
        for file in files:
            file_path = os.path.join(root, file)
            rel_path = os.path.relpath(file_path, folder_path)
            
            try:
                # Tenta escrever o arquivo normalmente
                zip_handle.write(file_path, rel_path)
            except ValueError as e:
                if "timestamps before 1980" in str(e):
                    print(f"Arquivo com data antiga encontrado: {rel_path}")
                    # Força a data para 01/01/1980
                    zinfo = zipfile.ZipInfo(rel_path)
                    zinfo.date_time = (1980, 1, 1, 0, 0, 0)
                    zinfo.compress_type = zipfile.ZIP_DEFLATED
                    with open(file_path, 'rb') as f:
                        zip_handle.writestr(zinfo, f.read())
                else:
                    raise e

# Restante do código permanece igual...

zip_filename = "Mythwood-Addon.mcaddon"

with zipfile.ZipFile(zip_filename, 'w', zipfile.ZIP_DEFLATED) as zipf:
    if os.path.exists("RP"):
        print("Adicionando conteúdo da pasta RP ao zip...")
        zip_folder_contents("RP", zipf)
    else:
        print("Pasta RP não encontrada!")
    
    if os.path.exists("BP"):
        print("Adicionando conteúdo da pasta BP ao zip...")
        zip_folder_contents("BP", zipf)
    else:
        print("Pasta BP não encontrada!")

print(f"Addon build successful - Arquivo '{zip_filename}' criado com sucesso!")