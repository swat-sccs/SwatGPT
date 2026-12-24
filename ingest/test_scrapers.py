"""Frontmatter and pruning/refresh tests for ../scrape_kb.py, ../scrape_www.py and ../scrape_catalog.py.

Run from ingest/:
  uv run --no-project --with requests --with trafilatura --with html2text \
    python -m unittest test_scrapers

Only the HTTP fetch boundary is faked; slugging, extraction, writing and pruning are real.
"""

import sys
import hashlib
import tempfile
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import scrape_kb
import scrape_www
import scrape_catalog
import merge_printers

WWW = "https://www.swarthmore.edu"
PARAGRAPH = (
    "Students should contact the office during regular business hours for help with "
    "registration, enrollment verification, transcripts and related academic records. "
)


def page(title):
    paragraphs = "".join(f"<p>{title}: {PARAGRAPH}{n}</p>" for n in range(4))
    return (
        f'<html lang="en"><head><title>{title} | Swarthmore College</title></head>'
        f"<body><main><article><h1>{title}</h1>{paragraphs}</article></main></body></html>"
    )


QUOTED_TITLE = 'Printing "Policies" \\ FAQ'
QUOTED_YAML = 'title: "Printing \\"Policies\\" \\\\ FAQ"'


class TitleQuotingTest(unittest.TestCase):
    """Every scraper escapes the YAML title instead of swapping quotes, so it still equals the H1."""

    def test_kb_frontmatter_quotes_categories(self):
        categories = ["Printing: Mac & PC", "#Wi-Fi", 'Say "hi"']
        text = scrape_kb.frontmatter("Title", "https://kb.swarthmore.edu/wiki/T", 7, categories, "body")
        lines = text.splitlines()
        self.assertIn('  - "Printing: Mac & PC"', lines)
        self.assertIn('  - "#Wi-Fi"', lines)
        self.assertIn('  - "Say \\"hi\\""', lines)

    def test_kb_frontmatter_escapes_quotes_and_backslashes(self):
        text = scrape_kb.frontmatter(QUOTED_TITLE, "https://kb.swarthmore.edu/wiki/Printing", 7, ["Printing"], "body")
        self.assertIn(QUOTED_YAML, text.splitlines())
        self.assertIn(f"content_hash: {hashlib.sha256(b'body').hexdigest()}", text.splitlines())
        self.assertIn(f'scraped_at: "{scrape_kb.SCRAPED_AT}"', text.splitlines())
        self.assertEqual(text.splitlines()[-1], "---")

    def test_www_frontmatter_escapes_quotes_and_backslashes(self):
        text = scrape_www.frontmatter(QUOTED_TITLE, f"{WWW}/registrar", "registrar", "body")
        self.assertIn(QUOTED_YAML, text.splitlines())
        self.assertIn(f'scraped_at: "{scrape_www.SCRAPED_AT}"', text.splitlines())

    def test_catalog_quote_escapes_quotes_and_backslashes(self):
        self.assertEqual(f"title: {scrape_catalog.quote(QUOTED_TITLE)}", QUOTED_YAML)
        self.assertEqual(scrape_catalog.quote("plain"), '"plain"')


class TempOutDir(unittest.TestCase):
    module = None

    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.out = Path(self.tmp.name)
        self.patch(self.module, "OUT_DIR", self.out)

    def patch(self, target, name, value):
        patcher = mock.patch.object(target, name, value)
        patcher.start()
        self.addCleanup(patcher.stop)

    def files(self):
        return {p.name for p in self.out.glob("*.md")}


class FakeResponse:
    def __init__(self, url, body=b"<html></html>", encoding="utf-8"):
        self.url, self.body, self.encoding = url, body, encoding

    def __enter__(self):
        return self

    def __exit__(self, *exc):
        return False

    def raise_for_status(self):
        pass

    def iter_content(self, chunk_size):
        for start in range(0, len(self.body), chunk_size):
            yield self.body[start:start + chunk_size]


class ScrapeWwwFetchTest(unittest.TestCase):
    """The crawl stays on www.swarthmore.edu and refuses oversized pages."""

    def fetch_with(self, response):
        with mock.patch.object(scrape_www.session, "get", return_value=response):
            return scrape_www.fetch(f"{WWW}/registrar")

    def test_allowlist_rejects_other_hosts_and_schemes(self):
        self.assertTrue(scrape_www.allowed(f"{WWW}/registrar/grades"))
        self.assertFalse(scrape_www.allowed("https://evil.example/registrar/grades"))
        self.assertFalse(scrape_www.allowed("https://www.swarthmore.edu.evil.example/registrar"))
        self.assertFalse(scrape_www.allowed("http://www.swarthmore.edu/registrar/grades"))

    def test_fetch_rejects_off_site_redirects(self):
        with self.assertRaises(ValueError):
            self.fetch_with(FakeResponse("https://evil.example/landing"))

    def test_fetch_rejects_oversized_pages(self):
        with mock.patch.object(scrape_www, "MAX_PAGE_BYTES", 10):
            with self.assertRaises(ValueError):
                self.fetch_with(FakeResponse(f"{WWW}/registrar", body=b"x" * 11))

    def test_fetch_returns_on_site_body(self):
        self.assertEqual(self.fetch_with(FakeResponse(f"{WWW}/registrar", body="caf\u00e9".encode())), "caf\u00e9")


class ScrapeWwwTest(TempOutDir):
    module = scrape_www

    def setUp(self):
        super().setUp()
        self.patch(scrape_www, "SLEEP", 0)
        self.patch(scrape_www, "RESUME", False)
        self.fetched = []

    def run_scraper(self, urls, failing=()):
        def fetch(url):
            self.fetched.append(url)
            if url in failing:
                raise RuntimeError("503 Service Unavailable")
            return page(url.rsplit("/", 1)[-1])

        self.patch(scrape_www, "sitemap_urls", lambda: list(urls))
        self.patch(scrape_www, "fetch", fetch)
        scrape_www.main()

    def seed(self, *stems):
        for stem in stems:
            (self.out / f"{stem}.md").write_text("---\ntitle: old\n---\n\nold copy\n")

    def test_failed_fetch_keeps_existing_pages(self):
        self.seed("registrar-transcripts", "registrar-grades", "registrar-retired")
        self.run_scraper(
            [f"{WWW}/registrar/transcripts", f"{WWW}/registrar/grades"],
            failing={f"{WWW}/registrar/grades"},
        )
        self.assertEqual(
            self.files(),
            {"registrar-transcripts.md", "registrar-grades.md", "registrar-retired.md"},
        )
        self.assertIn("old copy", (self.out / "registrar-grades.md").read_text())

    def test_clean_run_prunes_removed_pages(self):
        stems = [f"registrar-page{n}" for n in range(9)]
        self.seed(*stems, "registrar-retired")
        self.patch(scrape_www, "MAX_PRUNE_RATIO", 0.5)
        self.run_scraper([f"{WWW}/registrar/page{n}" for n in range(9)])
        self.assertEqual(self.files(), {f"{stem}.md" for stem in stems})

    def test_mass_prune_is_skipped(self):
        self.seed(*(f"its-page{n}" for n in range(5)))
        self.run_scraper([f"{WWW}/registrar/only"])
        self.assertEqual(len(self.files()), 6)

    def test_empty_allowlist_refuses_to_run(self):
        self.seed("registrar-transcripts")
        with self.assertRaises(SystemExit):
            self.run_scraper([f"{WWW}/news/story"])
        self.assertEqual(self.files(), {"registrar-transcripts.md"})

    def test_resume_keeps_collision_variant(self):
        dashed, nested = f"{WWW}/registrar/a-b", f"{WWW}/registrar/a/b"
        self.run_scraper([dashed, nested])
        variant = f"registrar-a-b-{scrape_www.url_hash(nested)}.md"
        self.assertEqual(self.files(), {"registrar-a-b.md", variant})

        self.fetched.clear()
        self.patch(scrape_www, "RESUME", True)
        self.run_scraper([dashed, nested])
        self.assertEqual(self.fetched, [])
        self.assertEqual(self.files(), {"registrar-a-b.md", variant})


class ScrapeKbTest(TempOutDir):
    module = scrape_kb

    def setUp(self):
        super().setUp()
        self.patch(scrape_kb, "SLEEP", 0)

    def run_scraper(self, titles, failing=()):
        def fetch_page(title):
            if title in failing:
                raise RuntimeError("HTTP 503")
            return {"text": f"<h1>{title}</h1><p>{title}: {PARAGRAPH}</p>", "categories": []}

        pages = [{"title": title, "pageid": 1000 + n} for n, title in enumerate(titles)]
        self.patch(scrape_kb, "list_all_pages", lambda: pages)
        self.patch(scrape_kb, "fetch_page", fetch_page)
        scrape_kb.main()

    def seed(self, *stems):
        for stem in stems:
            (self.out / f"{stem}.md").write_text("---\ntitle: old\n---\n\nold copy\n")

    def test_clean_run_prunes_removed_articles(self):
        self.seed("eduroam", "vpn", "retired-article")
        self.patch(scrape_kb, "MAX_PRUNE_RATIO", 0.5)
        self.run_scraper(["Eduroam", "VPN"])
        self.assertEqual(self.files(), {"eduroam.md", "vpn.md"})
        self.assertIn("# Eduroam", (self.out / "eduroam.md").read_text())

    def test_failed_fetch_keeps_every_existing_article(self):
        self.seed("eduroam", "vpn", "retired-article")
        self.run_scraper(["Eduroam", "VPN"], failing={"VPN"})
        self.assertEqual(self.files(), {"eduroam.md", "vpn.md", "retired-article.md"})
        self.assertIn("old copy", (self.out / "vpn.md").read_text())

    def test_mass_prune_is_skipped(self):
        self.seed(*(f"article{n}" for n in range(5)))
        self.run_scraper(["Eduroam"])
        self.assertEqual(len(self.files()), 6)

    def test_subdirectories_are_never_pruned(self):
        (self.out / "www").mkdir()
        (self.out / "www" / "page.md").write_text("---\ntitle: www\n---\n")
        self.run_scraper(["Eduroam"])
        self.assertTrue((self.out / "www" / "page.md").exists())


def printer_page(queue, location):
    return "\n".join([
        "---",
        f'title: "{queue} Printer"',
        f"source: https://kb.swarthmore.edu/wiki/{queue}_Printer",
        "---",
        "",
        f"# {queue} Printer",
        "",
        "Department | ITS",
        f"Location | {location}",
        f"Queue Name | {queue}",
        "Printer Model | Canon iR-ADV C5840",
        "Access | Faculty and staff",
        "Print Release Station | Yes",
        "",
        "## Connecting from Windows",
        "",
        "Add the queue name from the table above on swat-print.",
        "",
    ])


class MergePrintersTest(TempOutDir):
    module = merge_printers

    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.out = Path(self.tmp.name)
        self.patch(merge_printers, "INFO_DIR", self.out)

    def test_merged_docs_cite_the_printer_category_page(self):
        (self.out / "prtsrv-parrish1_Printer.md").write_text(printer_page("prtsrv-parrish1", "Parrish 100"))
        (self.out / "prtsrv-kohlberg2_Printer.md").write_text(printer_page("prtsrv-kohlberg2", "Kohlberg 200"))
        (self.out / "eduroam.md").write_text("---\ntitle: Eduroam\n---\n\nnot a printer\n")
        merge_printers.main()
        self.assertEqual(self.files(), {"printer-directory.md", "printer-setup-instructions.md", "eduroam.md"})
        for name in ("printer-directory.md", "printer-setup-instructions.md"):
            text = (self.out / name).read_text()
            self.assertIn(f"source: {merge_printers.PRINTER_CATEGORY_URL}", text.splitlines())
            self.assertNotIn("Main_Page", text)
        directory = (self.out / "printer-directory.md").read_text()
        self.assertIn("- **Source**: https://kb.swarthmore.edu/wiki/prtsrv-parrish1_Printer", directory)
        self.assertIn("from the Campus Printer Directory", (self.out / "printer-setup-instructions.md").read_text())


CATOID = 9
OLD_CATOID = 8
COURSES = {501: "CPSC 035. Data Structures", 502: "MATH 015. Calculus"}
PROGRAMS = {701: "Computer Science"}


class FakeAcalog:
    def __init__(self):
        self.calls = []
        self.failing = set()
        self.course_index_error = False
        self.course_ids = list(COURSES)

    def fetch(self, path, params):
        self.calls.append((path, dict(params)))
        if path == "index.php" and not params:
            return f'<option value="{CATOID}" selected>College Bulletin 2027-2028 <'
        if path == "index.php":
            return "".join(
                f'<a href="/content.php?catoid={CATOID}&navoid={navoid}">{label}</a>'
                for navoid, label in ((100, "Course Search"), (101, "Departments and Programs"), (102, "Degree Requirements"))
            )
        if path == "ajax/preview_filter.php" and params["nav_oid"] == "101":
            return "".join(
                f'<a href="preview_program.php?catoid={CATOID}&poid={poid}&returnto=101">{name}</a>'
                for poid, name in PROGRAMS.items()
            )
        if path == "ajax/preview_filter.php":
            if self.course_index_error:
                raise RuntimeError("still throttled after backoff cap")
            return "".join(f"showCourse('{CATOID}', '{coid}'" for coid in self.course_ids)
        if path == "ajax/preview_course.php":
            coid = int(params["coid"])
            if coid in self.failing:
                raise RuntimeError("HTTP 500")
            return f"<h3>{COURSES[coid]}</h3><p>Fresh 2027 description. 1 credit.</p>"
        if path == "ajax/preview_program.php":
            return "<h1>Computer Science</h1><p>Fresh program text.</p>"
        if path == "ajax/preview_page.php":
            return '<h2 class="acalog-permalink-title">Degree Requirements</h2><p>Fresh policy.</p>'
        raise AssertionError(f"unexpected fetch {path} {params}")


class ScrapeCatalogTest(TempOutDir):
    module = scrape_catalog

    def setUp(self):
        super().setUp()
        self.acalog = FakeAcalog()
        self.patch(scrape_catalog, "fetch", self.acalog.fetch)
        self.patch(scrape_catalog, "REQUEST_PACING", 0)
        self.patch(scrape_catalog, "RESUME", False)

    def seed(self, filename, kind, catoid, item_id, text="Stale description."):
        param = {"course": "coid", "program": "poid", "policy": "navoid"}[kind]
        (self.out / filename).write_text(
            f'---\ntitle: "x"\nsource: {scrape_catalog.BASE}/p.php?catoid={catoid}&{param}={item_id}\n'
            f"type: {kind}\ncatalog_year: 2026-2027\n---\n\n{text}\n"
        )

    def read(self, filename):
        return (self.out / filename).read_text()

    def expected_files(self):
        return {
            "cpsc-035-data-structures.md",
            "math-015-calculus.md",
            "program-computer-science.md",
            "policy-degree-requirements.md",
        }

    def test_rollover_replaces_old_year_without_suffix(self):
        self.seed("cpsc-035-data-structures.md", "course", OLD_CATOID, 401)
        self.seed("hist-001-retired-course.md", "course", OLD_CATOID, 402)
        scrape_catalog.main()
        self.assertEqual(self.files(), self.expected_files())
        self.assertIn("catalog_year: 2027-2028", self.read("cpsc-035-data-structures.md"))
        self.assertIn(f'scraped_at: "{scrape_catalog.SCRAPED_AT}"', self.read("cpsc-035-data-structures.md"))
        self.assertIn("Fresh 2027", self.read("cpsc-035-data-structures.md"))

    def test_same_year_rerun_refreshes_content(self):
        self.seed("cpsc-035-data-structures.md", "course", CATOID, 501)
        scrape_catalog.main()
        self.assertNotIn("Stale", self.read("cpsc-035-data-structures.md"))
        self.assertEqual(self.files(), self.expected_files())

    def test_resume_skips_current_catalog_items(self):
        self.seed("cpsc-035-data-structures.md", "course", CATOID, 501)
        self.patch(scrape_catalog, "RESUME", True)
        scrape_catalog.main()
        fetched = {c[1].get("coid") for c in self.acalog.calls if c[0] == "ajax/preview_course.php"}
        self.assertEqual(fetched, {"502"})
        self.assertIn("Stale", self.read("cpsc-035-data-structures.md"))
        self.assertEqual(self.files(), self.expected_files())

    def test_failed_item_keeps_existing_file(self):
        self.seed("cpsc-035-old-title.md", "course", CATOID, 501)
        self.seed("hist-001-retired-course.md", "course", OLD_CATOID, 402)
        self.acalog.failing.add(501)
        scrape_catalog.main()
        self.assertIn("cpsc-035-old-title.md", self.files())
        self.assertNotIn("hist-001-retired-course.md", self.files())

    def test_index_failure_skips_pruning(self):
        self.seed("hist-001-retired-course.md", "course", OLD_CATOID, 402)
        self.acalog.course_index_error = True
        scrape_catalog.main()
        self.assertIn("hist-001-retired-course.md", self.files())

    def test_mass_prune_is_skipped(self):
        retired = [f"hist-{n:03d}-retired-course.md" for n in range(10)]
        for n, name in enumerate(retired):
            self.seed(name, "course", OLD_CATOID, 600 + n)
        scrape_catalog.main()
        self.assertTrue(set(retired) <= self.files())

    def test_empty_index_skips_pruning(self):
        self.seed("hist-001-retired-course.md", "course", OLD_CATOID, 402)
        self.acalog.course_ids = []
        scrape_catalog.main()
        self.assertIn("hist-001-retired-course.md", self.files())


if __name__ == "__main__":
    unittest.main()
