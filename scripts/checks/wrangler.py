"""wrangler.jsonc names one Worker, its static assets folder and one D1 binding, and holds nothing of an account: no
account id, no token, no vars entry, and the database id a placeholder (test/test_wrangler.py; SH-013, SH-014).
"""
import json
import re
import sys
from pathlib import Path

PLACEHOLDER = "set-by-the-release-recipe"
ASSETS = "./public"
SECRET_KEY = re.compile(r"token|secret|password|api_?key|account", re.IGNORECASE)
HEX_ID = re.compile(r"\b[0-9a-f]{32}\b|\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b", re.IGNORECASE)


def plain_json(text: str) -> str:
    """JSONC as JSON: each // comment outside a string dropped, and each comma before a closing bracket."""
    out: list[str] = []
    in_string = escaped = False
    i = 0
    while i < len(text):
        char = text[i]
        if in_string:
            out.append(char)
            in_string = not (char == '"' and not escaped)
            escaped = char == "\\" and not escaped
        elif char == '"':
            in_string = True
            out.append(char)
        elif text.startswith("//", i):
            while i < len(text) and text[i] != "\n":
                i += 1
            continue
        else:
            out.append(char)
        i += 1
    return re.sub(r",(\s*[}\]])", r"\1", "".join(out))


def keys_and_values(value: object, path: str = "") -> list[tuple[str, object]]:
    """Every key's path and value, nested ones included: {"a": {"b": 1}} gives [("a", {...}), ("a.b", 1)]."""
    found: list[tuple[str, object]] = []
    if isinstance(value, dict):
        for key, inner in value.items():
            found.append((f"{path}{key}", inner))
            found += keys_and_values(inner, f"{path}{key}.")
    elif isinstance(value, list):
        for at, inner in enumerate(value):
            found += keys_and_values(inner, f"{path}{at}.")
    return found


def problems_of(text: str) -> list[str]:
    """What is wrong with a wrangler.jsonc's text, in words."""
    try:
        config = json.loads(plain_json(text))
    except json.JSONDecodeError as error:
        return [f"wrangler.jsonc is not JSON with comments: {error.msg} at line {error.lineno}"]
    if not isinstance(config, dict):
        return ["wrangler.jsonc is not an object"]
    found: list[str] = []
    for path, value in keys_and_values(config):
        last = path.split(".")[-1]
        if last == "vars":
            found.append(f"{path} is a vars entry; a value the Worker needs is the release recipe's (SH-013)")
        elif SECRET_KEY.search(last):
            found.append(f"{path} names an account or a secret; the release recipe supplies it (SH-013)")
        elif isinstance(value, str) and HEX_ID.search(value):
            found.append(f"{path} holds an id; the release recipe supplies it (SH-013)")
    if not isinstance(config.get("name"), str) or not config.get("name"):
        found.append("wrangler.jsonc names no Worker")
    if config.get("assets") != {"directory": ASSETS}:
        found.append(f"the assets folder is not {ASSETS}")
    databases = config.get("d1_databases")
    if not (isinstance(databases, list) and len(databases) == 1 and isinstance(databases[0], dict)):
        found.append("wrangler.jsonc has not exactly one D1 binding")
    elif databases[0].get("database_id") != PLACEHOLDER:
        found.append(f"the database id is filled; it is {PLACEHOLDER} until the release recipe sets it (SH-013)")
    return found


def problems(root: Path) -> list[str]:
    """The repository's problems: wrangler.jsonc at the root, or that it is missing."""
    path = root / "wrangler.jsonc"
    return problems_of(path.read_text()) if path.is_file() else ["no wrangler.jsonc"]


if __name__ == "__main__":
    found = problems(Path(__file__).resolve().parents[2])
    for line in found:
        print(f"wrangler: {line}")
    sys.exit(1 if found else 0)
