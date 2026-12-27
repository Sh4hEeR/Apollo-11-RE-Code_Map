"""Turn one line of AGC assembly into (label, opcode, operand, offset).

Layout quirks handled here:
  * A label starts in column 0; everything else is indented.
  * "+3" or "-1" in front of an opcode is a position marker, not a label,
    even on the rare lines where it was typed in column 0.
  * Real labels can start with a digit or sign (1406ALM, 3/4DP, -DEC103).
  * A leading minus on an opcode (-CCS, -2CADR) stores the negated word.
"""
import re
from dataclasses import dataclass

MARKER = re.compile(r"^[+-]\d+D?$")
OFFSET = re.compile(r"^[+-]\d+D?(,[12])?$")


@dataclass(frozen=True)
class Line:
    file: str
    number: int
    label: str | None
    op: str | None
    args: tuple[str, ...]
    text: str

    @property
    def symbol(self) -> str | None:
        """First operand, without an index suffix (TABLE,1 -> TABLE)."""
        return strip_index(self.args[0]) if self.args else None

    @property
    def offset(self) -> str:
        if len(self.args) > 1 and OFFSET.match(self.args[1]):
            return self.args[1].split(",")[0]
        return ""


def strip_index(token: str) -> str:
    return re.sub(r",[12]$", "", token)


def lex_line(file: str, number: int, raw: str) -> Line | None:
    code = raw.split("#", 1)[0].rstrip()
    if not code.strip() or code.startswith("$"):
        return None
    tokens = code.split()
    label = None
    if MARKER.match(tokens[0]) and len(tokens) > 1:
        tokens = tokens[1:]
    elif not code[0].isspace():
        label, tokens = tokens[0], tokens[1:]
    op = tokens[0] if tokens else None
    return Line(file, number, label, op, tuple(tokens[1:]), raw.strip())


def lex(file: str, text: str) -> list[Line]:
    lines = (lex_line(file, n, raw) for n, raw in enumerate(text.splitlines(), 1))
    return [line for line in lines if line]
