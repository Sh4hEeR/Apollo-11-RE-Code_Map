"""Extract typed references between files.

Types
  call          TC to a routine
  jump          TCF / BZF / BZMF to a routine
  bank          transfer through a bank-switching helper, or a stored code address
  schedule      a routine handed to the job or task scheduler to run later
  interpretive  CALL, GOTO, RTB, branches... inside the interpretive language
  memory        shared variable or constant
"""
from dataclasses import dataclass

from . import opcodes as ops
from .lexer import Line, strip_index
from .symbols import Symbol, SymbolTable

EDGE_TYPES = ("call", "jump", "bank", "schedule", "interpretive", "memory")


@dataclass(frozen=True)
class Reference:
    source: str
    target: str
    type: str
    line: int      # line in the source file where the symbol is written
    symbol: str
    via: str       # instruction or helper responsible


def _address_after(lines: list[Line], i: int) -> int | None:
    """Index of the address word that follows a helper call, if there is one."""
    for j in range(i + 1, len(lines)):
        if lines[j].file != lines[i].file:
            return None
        op = ops.base_op(lines[j].op)
        if op in ops.ADDRESSES:
            return j
        if op not in ops.LAYOUT:  # EBANK= may sit between the call and the address
            return None
    return None


def extract(lines: list[Line], symbols: SymbolTable) -> list[Reference]:
    refs: list[Reference] = []
    consumed: set[int] = set()
    transfer: str | None = None   # transfer opcode on the current interpretive line
    in_operands = False           # inside the operand lines of an interpretive op

    def add(line: Line, symbol: Symbol | None, type_: str, via: str) -> None:
        if symbol and symbol.name not in ops.REGISTERS and symbol.file != line.file:
            refs.append(Reference(line.file, symbol.file, type_, line.number,
                                  _written_symbol(line), via))

    for i, line in enumerate(lines):
        if i and lines[i - 1].file != line.file:
            in_operands = False
        if i in consumed:
            continue
        op = ops.base_op(line.op)

        # Interpretive language: opcodes first, their operands on later lines.
        if op in ops.INTERPRETIVE:
            in_operands = True
            names = (op, *line.args)
            transfer = next((n for n in names if n in ops.TRANSFERS), None)
            if op in ops.STORES:
                transfer = op if op == "STCALL" else None
                add(line, symbols.lookup(line.symbol), "memory", op)
            continue
        if in_operands and op and op not in ops.KNOWN:
            found = symbols.lookup(strip_index(op).lstrip("-")) or symbols.lookup(strip_index(op))
            if found and found.kind == "code" and transfer:
                add(line, symbols.lookup_code(found.name), "interpretive", transfer)
            else:
                add(line, found, "memory", "interpretive operand")
            continue
        in_operands = False

        if op in ops.CALLS or op in ops.JUMPS:
            name = line.symbol
            if name in ops.BANK_HELPERS or name in ops.SCHEDULERS:
                scheduled = name in ops.SCHEDULERS
                j = _address_after(lines, i)
                if j is not None:
                    consumed.add(j)
                    add(lines[j], symbols.lookup_code(lines[j].symbol),
                        "schedule" if scheduled else "bank", name)
                if j is not None and not scheduled:
                    continue  # the helper is only a doorway; keep the real target
            target = symbols.lookup_code(name)
            if target and target.kind == "data":
                # TC to a variable: destination is only known at run time.
                add(line, target, "memory", f"indirect {op}")
            else:
                add(line, target, "call" if op in ops.CALLS else "jump", op)
        elif op in ops.MEMORY:
            add(line, symbols.lookup(line.symbol), "memory", op)
        elif op in ops.ADDRESSES and not op.startswith("BBCON"):
            target = symbols.lookup_code(line.symbol)
            if target and target.kind == "code":
                add(line, target, "bank", f"stored {op}")
            else:
                add(line, symbols.lookup(line.symbol), "memory", op)
        elif op in ops.ALIASES:
            target = symbols.lookup(line.symbol)
            if target and target.kind == "data":
                add(line, target, "memory", "alias")
    return refs


def _written_symbol(line: Line) -> str:
    """The operand as it appears in the listing, e.g. 'THROTTLE +3'."""
    if ops.base_op(line.op) in ops.KNOWN:
        return f"{line.symbol} {line.offset}".strip()
    return strip_index(line.op or "")


def unknown_opcodes(lines: list[Line], symbols: SymbolTable) -> dict[str, int]:
    """Tokens in opcode position that are neither opcodes, symbols nor numbers."""
    counts: dict[str, int] = {}
    for line in lines:
        op = ops.base_op(line.op)
        if op is None or op in ops.KNOWN or strip_index(op) in symbols \
                or strip_index(line.op) in symbols or strip_index(op).lstrip("+").rstrip("D").isdigit():
            continue
        counts[line.op] = counts.get(line.op, 0) + 1
    return counts
