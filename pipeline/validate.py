"""Consistency checks on the finished data, re-reading the source independently."""
from pathlib import Path

STATUSES = {"draft", "reviewed"}


def validate(data: dict, source: Path) -> list[str]:
    problems: list[str] = []
    nodes = {n["id"]: n for n in data["nodes"]}
    if len(nodes) != len(data["nodes"]):
        problems.append("duplicate node ids")
    if len({e["id"] for e in data["edges"]}) != len(data["edges"]):
        problems.append("duplicate edge ids")

    text: dict[str, list[str]] = {}
    for id_, node in nodes.items():
        path = source / node["program"] / node["file"]
        if not path.exists():
            problems.append(f"{id_}: {path} does not exist")
            continue
        text[id_] = path.read_text(encoding="utf-8").splitlines()
        if node["category"] not in data["categories"]:
            problems.append(f"{id_}: unknown category {node['category']!r}")
        if node["pseudocodeStatus"] not in STATUSES:
            problems.append(f"{id_}: status must be one of {sorted(STATUSES)}")
        if not node["summary"] or not node["pseudocode"]:
            problems.append(f"{id_}: summary or pseudocode is empty")
        for block in node["pseudocode"]:
            if not text[id_][block["line"] - 1].startswith(block["routine"]):
                problems.append(f"{id_}: {block['routine']} is not on line {block['line']}")

    for edge in data["edges"]:
        if edge["source"] not in nodes or edge["target"] not in nodes:
            problems.append(f"{edge['id']}: points to a missing node")
            continue
        if edge["type"] not in data["edgeTypes"]:
            problems.append(f"{edge['id']}: unknown type")
        if edge["weight"] != len(edge["sites"]):
            problems.append(f"{edge['id']}: weight does not match its sites")
        for site in edge["sites"]:
            row = text[edge["source"]][site["line"] - 1].split("#")[0]
            if site["symbol"].split()[0] not in row:
                problems.append(f"{edge['id']}: {site['symbol']} not on line {site['line']}")
    return problems
