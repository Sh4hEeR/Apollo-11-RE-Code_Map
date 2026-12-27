"""Symbol table: where each label is defined, and whether it is code or data."""
from dataclasses import dataclass

from . import opcodes as ops
from .lexer import Line


@dataclass(frozen=True)
class Symbol:
    name: str
    file: str
    line: int
    kind: str  # "code" or "data"


class SymbolTable:
    def __init__(self, lines: list[Line]):
        self._defs: dict[str, tuple[Line, Line]] = {}
        self.duplicates: list[str] = []
        for i, line in enumerate(lines):
            if not line.label:
                continue
            if line.label in self._defs:
                self.duplicates.append(line.label)
                continue
            # A label alone on its line names whatever statement comes next.
            body = line
            if line.op is None and i + 1 < len(lines) and lines[i + 1].file == line.file:
                body = lines[i + 1]
            self._defs[line.label] = (line, body)

    def __contains__(self, name: str) -> bool:
        return name in self._defs

    def __len__(self) -> int:
        return len(self._defs)

    def kind(self, name: str, _seen: frozenset = frozenset()) -> str:
        line, body = self._defs[name]
        op = ops.base_op(body.op)
        if op in ops.ALIASES:
            target = body.symbol
            if target in self._defs and target not in _seen:
                return self.kind(target, _seen | {name})
            # "NAME EQUALS" with no operand marks the current address.
            return "code" if target is None and "ERASABLE" not in line.file else "data"
        if op in ops.DATA or op in ops.ERASABLE:
            return "data"
        return "code"

    def lookup(self, name: str | None) -> Symbol | None:
        if name not in self._defs:
            return None
        line, _ = self._defs[name]
        return Symbol(name, line.file, line.number, self.kind(name))

    def lookup_code(self, name: str | None) -> Symbol | None:
        """Like lookup, but follows code aliases (DOALARM EQUALS ENDOFJOB)."""
        seen = set()
        while name in self._defs and name not in seen:
            seen.add(name)
            _, body = self._defs[name]
            if body.op in ops.ALIASES and body.symbol in self._defs:
                name = body.symbol
            else:
                break
        return self.lookup(name)
