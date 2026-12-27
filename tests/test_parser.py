"""One small case per AGC quirk that can create a false or missing edge."""
import unittest

from pipeline.edges import extract
from pipeline.lexer import lex, lex_line
from pipeline.symbols import SymbolTable

LIB = """\
BANKCALL\tDXCH\tBUF2
POSTJUMP\tXCH\tQ
WAITLIST\tINHINT
NOVAC\tINHINT
FAR\tCAF\tZERO
1406ALM\tTC\tFAR
MATHSUB\tVLOAD\tUNIT
\t\t\tVEC
CODEALIAS\tEQUALS\tFAR
+2\tTCF\tFAR
"""
MEM = """\
Q\tEQUALS\t2
SPEED\tERASE
VEC\tERASE\t+5
BUF2\tERASE\t+1
RETADR\tEQUALS\tSPEED
ZERO\tOCT\t0
"""


def refs(main: str):
    lines = lex("MAIN_FILE", main) + lex("LIB", LIB) + lex("ERASABLE", MEM)
    return [(r.type, r.target, r.symbol, r.via)
            for r in extract(lines, SymbolTable(lines)) if r.source == "MAIN_FILE"]


class Lexer(unittest.TestCase):
    def test_label_only_in_column_zero(self):
        self.assertEqual(lex_line("f", 1, "GO\tTC\tFAR").label, "GO")
        self.assertIsNone(lex_line("f", 1, "\tTC\tFAR").label)

    def test_position_marker_is_never_a_label(self):
        for raw in ("+2\tTCF\tFAR", " -1\tTS\tSPEED"):
            line = lex_line("f", 1, raw)
            self.assertIsNone(line.label)
            self.assertIn(line.op, ("TCF", "TS"))

    def test_signed_and_numeric_labels_are_real(self):
        for name in ("1406ALM", "-DEC103", "3/4DP", "-2SEC", "+ELBIT"):
            self.assertEqual(lex_line("f", 1, f"{name}\tDEC\t1").label, name)

    def test_comments_and_blank_lines_are_dropped(self):
        self.assertEqual(lex("f", "# TC FAR\n\n\t\t# note\n$FILE.agc\n"), [])


class BasicLanguage(unittest.TestCase):
    def test_call_and_jump(self):
        self.assertEqual(refs("\tTC\tFAR"), [("call", "LIB", "FAR", "TC")])
        self.assertEqual(refs("\tTCF\tFAR"), [("jump", "LIB", "FAR", "TCF")])

    def test_extend_does_not_hide_the_branch(self):
        self.assertEqual(refs("\tEXTEND\n\tBZF\tFAR"), [("jump", "LIB", "FAR", "BZF")])

    def test_return_is_not_a_call(self):
        self.assertEqual(refs("\tTC\tQ"), [])

    def test_tc_to_variable_is_indirect(self):
        self.assertEqual(refs("\tTC\tRETADR"), [("memory", "ERASABLE", "RETADR", "indirect TC")])

    def test_relative_target_is_not_a_symbol(self):
        self.assertEqual(refs("\tTCF\t+2"), [])

    def test_label_starting_with_digit(self):
        self.assertEqual(refs("\tTCF\t1406ALM"), [("jump", "LIB", "1406ALM", "TCF")])

    def test_negated_opcode(self):
        self.assertEqual(refs("X\t-CCS\tSPEED"), [("memory", "ERASABLE", "SPEED", "CCS")])

    def test_loading_code_as_a_constant_is_memory(self):
        self.assertEqual(refs("\tCAF\tFAR")[0][0], "memory")

    def test_code_alias_is_followed(self):
        self.assertEqual(refs("\tTC\tCODEALIAS"), [("call", "LIB", "CODEALIAS", "TC")])


class Helpers(unittest.TestCase):
    def test_bankcall_uses_the_next_line(self):
        self.assertEqual(refs("\tTC\tBANKCALL\n\tCADR\tFAR"),
                         [("bank", "LIB", "FAR", "BANKCALL")])

    def test_bankcall_keeps_offset(self):
        self.assertEqual(refs("\tTC\tPOSTJUMP\n\tCADR\tFAR +3")[0][2], "FAR +3")

    def test_scheduler_gives_call_and_schedule(self):
        got = refs("\tTC\tNOVAC\n\tEBANK=\tSPEED\n\t2CADR\tFAR")
        self.assertEqual(got, [("schedule", "LIB", "FAR", "NOVAC"),
                               ("call", "LIB", "NOVAC", "TC")])

    def test_stored_code_address(self):
        self.assertEqual(refs("PTR\t2CADR\tFAR"), [("bank", "LIB", "FAR", "stored 2CADR")])

    def test_layout_directives_make_no_edges(self):
        self.assertEqual(refs("\tBANK\t32\n\tSETLOC\tFAR\n\tEBANK=\tSPEED"), [])


class Interpretive(unittest.TestCase):
    def test_call_target_is_on_a_later_line(self):
        self.assertEqual(refs("\tVLOAD\tCALL\n\t\tVEC\n\t\tMATHSUB"), [
            ("memory", "ERASABLE", "VEC", "interpretive operand"),
            ("interpretive", "LIB", "MATHSUB", "CALL")])

    def test_stcall_stores_then_calls(self):
        self.assertEqual(refs("\tSTCALL\tVEC\n\t\tMATHSUB"), [
            ("memory", "ERASABLE", "VEC", "STCALL"),
            ("interpretive", "LIB", "MATHSUB", "STCALL")])

    def test_indexed_operand(self):
        self.assertEqual(refs("\tVLOAD*\n\t\tVEC,1")[0][2], "VEC")

    def test_back_to_basic_after_exit(self):
        self.assertEqual(refs("\tEXIT\n\tTC\tFAR"), [("call", "LIB", "FAR", "TC")])


if __name__ == "__main__":
    unittest.main()
