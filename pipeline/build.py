"""Build docs/data/data.json from the AGC source.

Usage (from the project folder):
    python -m pipeline.build
    python -m pipeline.build --source path/to/Apollo-11
"""
import argparse
import json
import re
import subprocess
import sys
from collections import Counter, defaultdict
from pathlib import Path
from urllib.parse import quote

from . import opcodes as ops
from .edges import EDGE_TYPES, extract, unknown_opcodes
from .lexer import lex
from .symbols import SymbolTable
from .validate import validate

ROOT = Path(__file__).resolve().parent.parent
HERE = Path(__file__).resolve().parent

EDGE_INFO = {
    "call": ("Subroutine call", "TC: run a routine, then come back", True),
    "jump": ("Jump / branch", "TCF, BZF, BZMF: go there and don't come back", True),
    "bank": ("Cross-bank transfer", "Reaches a routine in another memory bank", True),
    "schedule": ("Scheduled job / task", "Asks the system to run a routine later", True),
    "interpretive": ("Interpreter call", "CALL, GOTO or RTB in the interpretive math language", True),
    "memory": ("Shared memory", "Reads or writes a variable or constant defined there", False),
}


def read_summary(path: Path) -> dict:
    """Parse a summaries/*.md file: simple 'key: value' header, then ## routines."""
    text = path.read_text(encoding="utf-8")
    match = re.match(r"---\n(.*?)\n---\n(.*)", text, re.S)
    if not match:
        raise ValueError(f"{path.name}: missing --- header")
    meta = dict(re.split(r":\s*", row, maxsplit=1) for row in match[1].splitlines() if row)
    parts = re.split(r"^## +(.+)$", match[2], flags=re.M)
    meta["routines"] = [(name.strip(), body.strip("\n"))
                        for name, body in zip(parts[1::2], parts[2::2])]
    return meta


def check_commit(source: Path, commit: str) -> None:
    """GitHub line links are only right if we parsed the commit they point to."""
    head = subprocess.run(["git", "-C", str(source), "rev-parse", "HEAD"],
                          capture_output=True, text=True).stdout.strip()
    dirty = subprocess.run(["git", "-C", str(source), "status", "--porcelain", "--", "*.agc"],
                           capture_output=True, text=True).stdout.strip()
    if head != commit or dirty:
        sys.exit(f"Source must be a clean checkout of {commit}\n  found {head or 'no git repo'}"
                 f"{' with edited .agc files' if dirty else ''}")


def build_program(source: Path, program: str, entries: list, config: dict):
    texts = {p.stem: p.read_text(encoding="utf-8")
             for p in sorted((source / program).glob("*.agc")) if p.stem != "MAIN"}
    lines = [line for name, text in texts.items() for line in lex(name, text)]
    symbols = SymbolTable(lines)
    refs = extract(lines, symbols)

    for op, count in unknown_opcodes(lines, symbols).items():
        print(f"  warning: unrecognised opcode {op!r} x{count} in {program}")

    chosen = {e["file"]: e for e in entries}
    outside = defaultdict(set)
    for r in refs:
        if r.source in chosen and r.target not in chosen:
            outside[r.source].add(r.target)
        if r.target in chosen and r.source not in chosen:
            outside[r.target].add(r.source)

    # Bank helpers are drawn as a direct edge to the real target, so record on
    # the helper's own file how much traffic passes through it.
    relayed = Counter(symbols.lookup(r.via).file for r in refs if r.via in ops.BANK_HELPERS)

    nodes = []
    for name, entry in chosen.items():
        meta = read_summary(HERE / "summaries" / program / f"{name}.md")
        pseudocode = []
        for routine, body in meta["routines"]:
            symbol = symbols.lookup(routine)
            if not symbol or symbol.file != name:
                raise ValueError(f"{name}.md: routine {routine!r} is not defined in that file")
            pseudocode.append({"routine": routine, "line": symbol.line, "text": body})
        nodes.append({
            "id": f"{program}/{name}",
            "label": meta["title"],
            "program": program,
            "file": f"{name}.agc",
            "category": meta["category"],
            "icon": meta.get("icon", "file"),
            "body": meta.get("body", "giant"),
            "lines": len(texts[name].splitlines()),
            "githubUrl": f"{config['repo']}/blob/{config['commit']}/{program}/{quote(name)}.agc",
            "summary": meta["summary"],
            "pseudocode": pseudocode,
            "pseudocodeStatus": meta["status"],
            "outsideLinks": len(outside[name]),
            "relayedCalls": relayed[name],
            "position": entry.get("position"),
            "portrait": entry.get("portrait"),
        })

    groups = defaultdict(list)
    for r in refs:
        if r.source in chosen and r.target in chosen:
            groups[r.source, r.target, r.type].append(r)
    edges = []
    for (src, dst, type_), group in sorted(
            groups.items(), key=lambda kv: (kv[0][0], kv[0][1], EDGE_TYPES.index(kv[0][2]))):
        edges.append({
            "id": f"{program}/{src}>{dst}:{type_}",
            "source": f"{program}/{src}",
            "target": f"{program}/{dst}",
            "type": type_,
            "weight": len(group),
            "sites": [{"line": r.line, "via": r.via, "symbol": r.symbol} for r in group],
        })
    return nodes, edges


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--source", type=Path, default=ROOT / "Apollo-11")
    parser.add_argument("--out", type=Path, default=ROOT / "docs" / "data" / "data.json")
    args = parser.parse_args()

    config = json.loads((HERE / "slice.json").read_text(encoding="utf-8"))
    check_commit(args.source, config["commit"])

    data = {
        "schemaVersion": 1,
        "source": {"repo": config["repo"], "commit": config["commit"]},
        "categories": config["categories"],
        "edgeTypes": {k: {"label": a, "description": b, "defaultVisible": c}
                      for k, (a, b, c) in EDGE_INFO.items()},
        "nodes": [], "edges": [],
    }
    for program, entries in config["programs"].items():
        nodes, edges = build_program(args.source, program, entries, config)
        data["nodes"] += nodes
        data["edges"] += edges

    problems = validate(data, args.source)
    if problems:
        sys.exit("Validation failed:\n  " + "\n  ".join(problems))
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(data, indent=1, ensure_ascii=False) + "\n",
                        encoding="utf-8", newline="\n")
    counts = Counter(e["type"] for e in data["edges"])
    print(f"Wrote {args.out}: {len(data['nodes'])} nodes, {len(data['edges'])} edges "
          f"({', '.join(f'{t} {counts[t]}' for t in EDGE_TYPES)})")


if __name__ == "__main__":
    main()
