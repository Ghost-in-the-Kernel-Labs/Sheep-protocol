"""wrangler.jsonc names one Worker, its assets and one D1 binding, and holds nothing of an account; planted breaks are
caught (SH-013, C-013)."""
import unittest

from scripts.checks import wrangler
from test.support import BROKEN, ROOT


class TheRepository(unittest.TestCase):
    def test_the_real_configuration_holds(self) -> None:
        self.assertEqual(wrangler.problems(ROOT), [])

    def test_the_planted_breaks_are_caught(self) -> None:
        root = BROKEN / "wrangler"
        self.assertEqual(wrangler.problems(root / "account"), ["account_id names an account or a secret; the release recipe supplies it (SH-013)"])
        self.assertEqual(wrangler.problems(root / "token"), ["d1_databases.0.api_token names an account or a secret; the release recipe supplies it (SH-013)"])
        self.assertEqual(wrangler.problems(root / "vars"), ["vars is a vars entry; a value the Worker needs is the release recipe's (SH-013)"])
        self.assertEqual(wrangler.problems(root / "filled"), [
            "d1_databases.0.database_id holds an id; the release recipe supplies it (SH-013)",
            "the database id is filled; it is set-by-the-release-recipe until the release recipe sets it (SH-013)",
        ])


class TheCheck(unittest.TestCase):
    def test_comments_and_trailing_commas_are_read(self) -> None:
        self.assertEqual(wrangler.plain_json('{\n  // a\n  "u": "http://x", // b\n  "v": [1,],\n}\n'), '{\n  \n  "u": "http://x", \n  "v": [1]\n}\n')
        self.assertEqual(wrangler.plain_json('{"q": "a \\" // not a comment"}'), '{"q": "a \\" // not a comment"}')

    def test_the_shape_is_required(self) -> None:
        self.assertEqual(wrangler.problems_of("{}"), ["wrangler.jsonc names no Worker", "the assets folder is not ./public", "wrangler.jsonc has not exactly one D1 binding"])
        self.assertEqual(wrangler.problems_of("[]"), ["wrangler.jsonc is not an object"])
        self.assertEqual(wrangler.problems_of("{"), ["wrangler.jsonc is not JSON with comments: Expecting property name enclosed in double quotes at line 1"])

    def test_an_id_anywhere_is_refused(self) -> None:
        text = '{"name": "w", "assets": {"directory": "./public"}, "d1_databases": [{"database_id": "set-by-the-release-recipe"}], "x": "0123456789abcdef0123456789abcdef"}'
        self.assertEqual(wrangler.problems_of(text), ["x holds an id; the release recipe supplies it (SH-013)"])

    def test_a_missing_file_is_a_problem(self) -> None:
        self.assertEqual(wrangler.problems(BROKEN / "wrangler"), ["no wrangler.jsonc"])
