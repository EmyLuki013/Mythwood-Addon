import os
import shutil
import json
from pathlib import Path

minecraft_path_roaming = os.path.join(os.getenv("APPDATA"), "Minecraft Bedrock\\Users\\Shared\\games\\com.mojang\\")

rp_path = os.path.join(minecraft_path_roaming, "development_resource_packs")
bp_path = os.path.join(minecraft_path_roaming, "development_behavior_packs")

CACHE_FILE = Path(".build_cache.json")

def load_cache():
    try:
        with CACHE_FILE.open("r", encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return {}

def save_cache(cache):
    tmp = CACHE_FILE.with_suffix(".tmp")
    with tmp.open("w", encoding="utf-8") as f:
        json.dump(cache, f, indent=2, ensure_ascii=False)
    tmp.replace(CACHE_FILE)

def sync_dir(src_root, dst_root, cache, prefix):
    src_root = os.path.abspath(src_root)
    copied = 0
    skipped = 0
    for root, dirs, files in os.walk(src_root):
        rel_root = os.path.relpath(root, src_root)
        if rel_root == ".":
            rel_root = ""
        target_root = os.path.join(dst_root, rel_root)
        os.makedirs(target_root, exist_ok=True)
        for name in files:
            src_path = os.path.join(root, name)
            rel_path = os.path.normpath(os.path.join(rel_root, name)).replace('\\', '/')
            key = f"{prefix}/{rel_path}"
            try:
                mtime = os.path.getmtime(src_path)
            except OSError:
                # skip files we can't stat
                continue
            cached = cache.get(key)
            dest_path = os.path.join(target_root, name)
            if cached is None or mtime > cached:
                try:
                    shutil.copy2(src_path, dest_path)
                    cache[key] = mtime
                    copied += 1
                except Exception:
                    # best-effort: skip on error
                    continue
            else:
                skipped += 1
    return copied, skipped


def main():
    cache = load_cache()
    total_copied = 0
    total_skipped = 0

    if os.path.isdir("RP"):
        c, s = sync_dir("RP", rp_path, cache, "RP")
        total_copied += c
        total_skipped += s
    else:
        print("Diretório 'RP' não encontrado; pulando.")

    if os.path.isdir("BP"):
        c, s = sync_dir("BP", bp_path, cache, "BP")
        total_copied += c
        total_skipped += s
    else:
        print("Diretório 'BP' não encontrado; pulando.")

    save_cache(cache)
    print(f"Addon build successful — copied: {total_copied}, skipped: {total_skipped}")


if __name__ == "__main__":
    main()
