"""Opcode vocabulary for the two languages found in AGC source files."""

# --- Basic (native machine) language ---------------------------------------
CALLS = {"TC", "TCR"}
JUMPS = {"TCF", "BZF", "BZMF"}
MEMORY = set(
    "CCS CA CAE CAF CS TS XCH LXCH QXCH DXCH AD ADS SU MSU MASK INCR AUG DIM "
    "DAS DCA DCS MP DV INDEX NDX".split()
)
# No symbolic operand, or an operand that is an I/O channel rather than memory.
BASIC_OTHER = set(
    "EXTEND INHINT RELINT NOOP RETURN RESUME DTCB DTCF COM DCOM DOUBLE DDOUBL "
    "SQUARE OVSK TCAA ZL ZQ XXALQ XLQ EDRUPT "
    "READ WRITE RAND WAND ROR WOR RXOR".split()
)

# --- Assembler directives and data -----------------------------------------
ADDRESSES = {"CADR", "2CADR", "FCADR", "GENADR", "2FCADR", "2BCADR", "ADRES", "ECADR",
             "REMADR", "BBCON", "BBCON*"}
ALIASES = {"=", "EQUALS"}
DATA = ADDRESSES | set("DEC DEC* 2DEC 2DEC* OCT OCTAL 2OCT VN MM NV DNCHAN DNPTR "
                       "1DNADR 2DNADR 3DNADR 4DNADR 5DNADR 6DNADR".split())
ERASABLE = {"ERASE"}
LAYOUT = {"BANK", "SETLOC", "BLOCK", "EBANK=", "SBANK=", "COUNT", "COUNT*", "MEMORY",
          "CHECK=", "=MINUS", "SUBRO", "BNKSUM"}

# --- Interpretive (virtual machine) language --------------------------------
STORES = {"STORE", "STODL", "STODL*", "STOVL", "STOVL*", "STCALL"}
# Used only to name the instruction responsible for an interpretive transfer.
TRANSFERS = set(
    "CALL CALRB CCALL CCALL* CGOTO CGOTO* GOTO RTB STCALL BPL BMN BZE BHIZ BOV BOVB "
    "BON BOF BOFF BONSET BONCLR BONINV BOFSET BOFCLR BOFINV SETGO CLRGO INVGO "
    "TIX,1 TIX,2".split()
)
_shifts = {f"{p}{n}{r}" for p in ("SL", "SR") for n in range(1, 5) for r in ("", "R")}
_shifts |= {f"{p}{n}" for p in ("VSL", "VSR") for n in range(1, 9)}
_starred = set(
    "BDDV BDSU BVSU DAD DDV DLOAD DMP DMPR DOT DSU MXV NORM PDDL PDVL SL SLOAD SLR "
    "SR SRR SSP TAD TLOAD V/SC VAD VLOAD VPROJ VSL VSR VSU VXM VXSC VXV".split()
)
_indexed = {f"{p},{n}" for n in "12" for p in
            "AXC AXT INCR LXA LXC SXA XAD XCHX XSU TIX".split()}
INTERPRETIVE = (
    TRANSFERS | STORES | _shifts | _starred | {s + "*" for s in _starred} | _indexed
    | set("ABS ABVAL ACOS ARCCOS ARCSIN ASIN CLEAR CLR COS COSINE DCOMP DSQ EXIT INVERT "
          "ITA ITCQ PUSH ROUND RVQ SET SETPD SIGN SIN SINE SQRT STADR STQ UNIT VCOMP "
          "VDEF VSQ".split())
)

# --- System routines with special meaning -----------------------------------
# The real destination is the address word written on the following line.
BANK_HELPERS = {"BANKCALL", "IBNKCALL", "POSTJUMP", "USPRCADR"}
SCHEDULERS = {"WAITLIST", "TWIDDLE", "LONGCALL", "NOVAC", "FINDVAC"}

# Central registers: every file uses them, so they say nothing about dependency.
REGISTERS = {"A", "L", "Q", "Z", "EBANK", "FBANK", "BBANK", "SUPERBNK"}


def base_op(op: str | None) -> str | None:
    """-CCS -> CCS: a negated opcode refers to the same operand."""
    if op and op.startswith("-") and len(op) > 1:
        return op[1:]
    return op


KNOWN = (CALLS | JUMPS | MEMORY | BASIC_OTHER | DATA | ALIASES | ERASABLE | LAYOUT
         | INTERPRETIVE)
