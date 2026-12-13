#!/usr/bin/env python3
"""Make a clean, editable project without inheriting previous renders or dependencies."""
import argparse
from pathlib import Path
from shutil import copyfile

START = Path(__file__).resolve().parents[1] / "assets" / "starter"
FILES = ("package.json", "package-lock.json", "film.json", "study.json", "kit.mjs",
         "orbit.mjs", "press.mjs", "render.mjs", "score.mjs", "inspect.py", "tests.mjs")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path)
    parser.add_argument("--archive", action="store_true", help="Create the Borrowed Dark documentary example")
    args = parser.parse_args()
    files = {name: START / name for name in FILES}
    if args.archive:
        archive = START.parent / "observatory"
        files = {key: START / key for key in ("kit.mjs", "render.mjs", "inspect.py")}
        for key in ("package.json", "package-lock.json", "eclipse.mjs", "film.json", "score.mjs",
                    "plate.jpg", "corona.jpg", "CREDITS.md", "Borrowed-Dark.en.srt"):
            files[key] = archive / key
    missing = [file for file, original in files.items() if not original.is_file()]
    if missing:
        parser.error("Incomplete starter. Missing " + ", ".join(missing))
    dest = args.directory.expanduser().absolute()
    if dest.exists():
        parser.error("Choose a fresh directory. Existing work is preserved.")
    dest.mkdir(parents=True, exist_ok=False)
    for file, original in files.items():
        copyfile(original, dest / file)
    (dest / ".gitignore").write_text("node_modules/\nout/\n__pycache__/\n")
    print(f"Created {dest}. Install with npm ci --ignore-scripts, then run npm run proof.")


if __name__ == "__main__":
    main()
