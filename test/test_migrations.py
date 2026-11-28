"""The migrations' columns are the leaf's fields and no listing has a column of free text; planted breaks are caught
(SH-012, SH-014, C-013)."""
import unittest

from scripts.checks import migrations
from test.support import BROKEN, ROOT


class TheRepository(unittest.TestCase):
    def test_the_real_migrations_hold(self) -> None:
        self.assertEqual(migrations.problems(ROOT), [])

    def test_the_real_leaf_is_read(self) -> None:
        fields = migrations.leaf_fields([p.read_text() for p in sorted((ROOT / "src" / "leaf").glob("*.ts"))])
        self.assertEqual(sorted(fields), ["agreements", "answers", "offers", "parties", "sites"])
        self.assertEqual(fields["offers"], ["id", "buyer", "good", "unit", "quantity", "priceCents", "termMonths", "lastDay", "status"])

    def test_the_planted_breaks_are_caught(self) -> None:
        self.assertEqual(migrations.problems(BROKEN / "migrations"), [
            "offers.note is not a field of the leaf's offers",
            "offers has no column lastDay",
            "offers.good is a column of text that is not a fixed choice (SH-012)",
            "offers.note is a column of text that is not a fixed choice (SH-012)",
            "no migration makes the table answers",
            "the table extras is no kind the leaf stores",
        ])


class TheCheck(unittest.TestCase):
    def test_a_spread_is_expanded(self) -> None:
        self.assertEqual(migrations.items("...A, 'b', \"c\"", {"A": ["x", "y"]}), ["x", "y", "b", "c"])
        self.assertEqual(migrations.items("...MISSING", {}), [])

    def test_columns_are_read_without_comments_or_constraints(self) -> None:
        sql = "-- a note\nCREATE TABLE t (\n  a TEXT NOT NULL, -- why\n  b INTEGER,\n  PRIMARY KEY (a),\n  CHECK (b > 0)\n);\n"
        self.assertEqual(migrations.tables(sql), {"t": [("a", "TEXT NOT NULL"), ("b", "INTEGER")]})

    def test_free_text_is_text_without_its_own_choice(self) -> None:
        self.assertTrue(migrations.free_text("a", "TEXT NOT NULL"))
        self.assertTrue(migrations.free_text("a", "TEXT CHECK (b IN ('x'))"))
        self.assertFalse(migrations.free_text("a", "TEXT NOT NULL CHECK (a IN ('x', 'y'))"))
        self.assertFalse(migrations.free_text("a", "INTEGER NOT NULL"))

    def test_a_text_column_outside_a_listing_is_allowed(self) -> None:
        fields = {"parties": ["id", "name"]}
        self.assertEqual(migrations.problems_of(fields, {"parties": [("id", "INTEGER"), ("name", "TEXT")]}), [])

    def test_a_leaf_without_stored_fields_is_a_problem(self) -> None:
        self.assertEqual(migrations.problems_of({}, {}), ["the leaf has no STORED_FIELDS"])
