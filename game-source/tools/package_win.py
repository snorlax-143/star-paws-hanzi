"""Package only the portable game, guide and notices. Run after the export tests."""
from pathlib import Path
from hashlib import sha256
import shutil
from zipfile import ZipFile, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parents[2]
BUILD = ROOT / "game-build"
DIST = ROOT / "StarPaws-win64.zip"


def digest(stream):
    h = sha256()
    for block in iter(lambda: stream.read(1024 * 1024), b""):
        h.update(block)
    return h.hexdigest()


def main():
    exe = BUILD / "StarPaws.exe"
    guide = BUILD / "玩法说明.txt"
    with exe.open("rb") as src:
        if src.read(2) != b"MZ":
            raise ValueError("Expected a Windows executable")
        src.seek(-4, 2)
        if src.read(4) != b"GDPC":
            raise ValueError("Export with embedded PCK first")
    (BUILD / "licenses").mkdir(exist_ok=True)
    members = [exe, guide]
    for name in ("Credits.txt", "ChineseCharacters-Apache-2.0.txt", "Fluent-Emoji-MIT.txt", "Godot-LICENSE.txt"):
        target = BUILD / "licenses" / name
        shutil.copyfile(ROOT / "game" / "licenses" / name, target)
        members.append(target)
    staged = DIST.with_suffix(".zip.tmp")
    names = {"星爪识字队/" + p.relative_to(BUILD).as_posix(): p for p in members}
    with ZipFile(staged, "w", compression=ZIP_DEFLATED, compresslevel=5) as z:
        for name, path in names.items():
            z.write(path, name)
    with ZipFile(staged) as z:
        if z.testzip() is not None or set(z.namelist()) != set(names):
            raise ValueError("Archive verification failed")
        for name, path in names.items():
            with z.open(name) as payload, path.open("rb") as src:
                if digest(payload) != digest(src):
                    raise ValueError("Hash mismatch for " + name)
    staged.replace(DIST)
    report = [f"All {len(members)} members passed CRC and SHA-256 verification."]
    for path in (DIST, exe, BUILD / "StarPaws-demo.mp4"):
        if path.is_file():
            with path.open("rb") as src:
                report.append(f"{digest(src)}  {path.stat().st_size:>10} bytes  {path.relative_to(ROOT).as_posix()}")
    (ROOT / "game-tests").mkdir(exist_ok=True)
    (ROOT / "game-tests" / "delivery.txt").write_text("\n".join(report) + "\n", encoding="utf8")
    print("\n".join(report))


if __name__ == "__main__":
    main()
