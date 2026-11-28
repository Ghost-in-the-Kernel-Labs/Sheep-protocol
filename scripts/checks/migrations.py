"""The migrations' tables are the leaf's stored kinds, their columns the leaf's fields, and no listing's table has a
column of free text (test/test_migrations.py; SH-012, SH-014, FOR-04).

The leaf's fields are read from its source: `STORED_FIELDS` in src/leaf/stored.ts, each kind a list of quoted names and
spreads of another leaf list (`[...OFFER_FIELDS, 'status']`), each such list an `export const NAME = [...]` of the
leaf. A table's columns are every `CREATE TABLE` of migrations/*.sql in name order. Files are git's list (C-001).
"""
import re
import sys
from pathlib import Path

if __name__ == "__main__":
    sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from scripts.checks.common import matching, tracked_files  # noqa: E402

LISTINGS: tuple[str, ...] = ("offers", "answers")
LIST = re.compile(r"export const (\w+) = \[(.*?)\]", re.DOTALL)
STORED = re.compile(r"export const STORED_FIELDS = \{(.*?)\n\}", re.DOTALL)
ENTRY = re.compile(r"(\w+): \[(.*?)\]", re.DOTALL)
TABLE = re.compile(r"CREATE TABLE (\w+) \((.*?)\n\);", re.DOTALL)
CONSTRAINT = ("PRIMARY", "FOREIGN", "UNIQUE", "CHECK", "CONSTRAINT")


def items(body: str, lists: dict[str, list[str]]) -> list[str]:
    """The names of a list's body, spreads expanded: "...A, 'b'" with A = ["x"] gives ["x", "b"]."""
    found: list[str] = []
    for part in (p.strip() for p in body.split(",")):
        if part.startswith("..."):
            found += lists.get(part[3:], [])
        elif part:
            found.append(part.strip("'\""))
    return found


def leaf_fields(sources: list[str]) -> dict[str, list[str]]:
    """Each stored kind's fields from the leaf's source texts: {"offers": ["id", ..., "status"], ...}; {} when no
    STORED_FIELDS is found."""
    lists = {name: items(body, {}) for text in sources for name, body in LIST.findall(text)}
    for text in sources:
        match = STORED.search(text)
        if match:
            return {kind: items(body, lists) for kind, body in ENTRY.findall(match.group(1))}
    return {}


def tables(sql: str) -> dict[str, list[tuple[str, str]]]:
    """Each table's columns as (name, definition) from the migrations' text, comments and constraints left out:
    "CREATE TABLE t (\\n  a TEXT NOT NULL\\n);" gives {"t": [("a", "TEXT NOT NULL")]}."""
    plain = re.sub(r"--[^\n]*", "", sql)
    found: dict[str, list[tuple[str, str]]] = {}
    for name, body in TABLE.findall(plain):
        lines = [line.strip().rstrip(",") for line in body.splitlines() if line.strip()]
        found[name] = [(line.split()[0], " ".join(line.split()[1:])) for line in lines if line.split()[0] not in CONSTRAINT]
    return found


def free_text(column: str, definition: str) -> bool:
    """Whether a column holds text that is not a fixed choice: TEXT with no `CHECK (<column> IN (`."""
    return definition.split()[0].upper() == "TEXT" and f"CHECK ({column} IN (" not in definition


def problems_of(fields: dict[str, list[str]], made: dict[str, list[tuple[str, str]]]) -> list[str]:
    """Every disagreement between the leaf's fields and the migrations' tables, in words."""
    if not fields:
        return ["the leaf has no STORED_FIELDS"]
    found: list[str] = []
    for kind, names in fields.items():
        if kind not in made:
            found.append(f"no migration makes the table {kind}")
            continue
        columns = [column for column, _ in made[kind]]
        found += [f"{kind}.{column} is not a field of the leaf's {kind}" for column in columns if column not in names]
        found += [f"{kind} has no column {name}" for name in names if name not in columns]
        if kind in LISTINGS:
            found += [f"{kind}.{column} is a column of text that is not a fixed choice (SH-012)" for column, definition in made[kind] if free_text(column, definition)]
    found += [f"the table {name} is no kind the leaf stores" for name in made if name not in fields]
    return found


def problems(root: Path) -> list[str]:
    """The repository's problems: the leaf under src/leaf against migrations/*.sql."""
    files = tracked_files(root)
    sources = [path.read_text() for path in matching(files, root, "src/leaf/*.ts")]
    sql = "\n".join(path.read_text() for path in matching(files, root, "migrations/*.sql"))
    return problems_of(leaf_fields(sources), tables(sql))


if __name__ == "__main__":
    found = problems(Path(__file__).resolve().parents[2])
    for line in found:
        print(f"migrations: {line}")
    sys.exit(1 if found else 0)
