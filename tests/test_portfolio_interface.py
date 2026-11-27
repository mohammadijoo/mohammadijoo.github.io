"""Regression coverage for bilingual portfolio navigation and contact layout."""
import unittest
from test_portfolio_localization import PortfolioLocalizationTests as Fixture
from playwright.sync_api import expect


class PortfolioInterfaceTests(unittest.TestCase):
    setUpClass = classmethod(Fixture.setUpClass.__func__)
    setUp = Fixture.setUp
    def test_bilingual_section_alignment_and_active_link(self):
        self.page.emulate_media(reduced_motion="reduce")
        for width, height in ((1280, 720), (1440, 900), (390, 844)):
            self.page.set_viewport_size({"width": width, "height": height})
            for path in ("index.html", "index-fa.html"):
                self.page.goto(self.origin + "/" + path)
                for section in ("about", "experience", "projects", "skills", "education",
                                "publication", "lifestyle", "courses", "contact", "donations", "home"):
                    if width <= 940:
                        self.page.locator(".mobile-nav-toggle").click()
                    link = self.page.locator(f'.side-nav a[href="#{section}"]')
                    if link.locator("xpath=ancestor::details").count():
                        self.page.locator(".nav-more > summary").click()
                    link.click()
                    expect(link).to_have_class("nav-link active")
                    expect(link).to_have_attribute("aria-current", "location")
                    expect(self.page.locator(".side-nav a.active")).to_have_count(1)
                    self.page.wait_for_function("""id => {
                        const top = document.getElementById(id).getBoundingClientRect().top;
                        const header = document.getElementById('novaHeader').getBoundingClientRect().bottom;
                        return Math.abs(top - (id === 'home' ? 0 : header)) <= 3;
                    }""", arg=section)

    def test_bilingual_contact_groups_and_mobile_more_alignment(self):
        self.page.emulate_media(reduced_motion="reduce")
        for path in ("index.html", "index-fa.html"):
            self.page.set_viewport_size({"width": 1440, "height": 900})
            self.page.goto(self.origin + "/" + path)
            groups = self.page.locator("#contact .contact-grid")
            expect(groups).to_have_count(2)
            for row, prefixes in enumerate((("mailto:", "https://t.me/", "https://wa.me/"),
                                             ("https://github.com/", "https://mohammadijoo.github.io/", "https://www.youtube.com/"))):
                cards = groups.nth(row).locator("a")
                expect(cards).to_have_count(3)
                self.assertEqual(len({round(card.bounding_box()["y"]) for card in cards.all()}), 1)
                for card, prefix in zip(cards.all(), prefixes):
                    self.assertTrue(card.get_attribute("href").startswith(prefix))
            self.page.set_viewport_size({"width": 390, "height": 844})
            self.page.locator(".mobile-nav-toggle").click()
            summary = self.page.locator(".nav-more > summary")
            summary.click()
            self.assertTrue(summary.evaluate("""el => parseFloat(getComputedStyle(el).gap) >= 16"""))
            first = self.page.locator(".side-nav > .nav-link").first.bounding_box()
            box = summary.bounding_box()
            self.assertAlmostEqual(first["x"], box["x"], delta=2)
            self.assertAlmostEqual(first["width"], box["width"], delta=2)

    def test_navigation_initialization_does_not_disable_hero(self):
        # Block CDN imports via the inherited fixture. The Canvas fallback
        # must still start, and navigation must not throw a startup error.
        self.page.emulate_media(reduced_motion="no-preference")
        self.page.set_viewport_size({"width": 1440, "height": 900})
        for path in ("index.html", "index-fa.html"):
            errors = []
            def record(error):
                errors.append(str(error))
            self.page.on("pageerror", record)
            try:
                self.page.goto(self.origin + "/" + path, wait_until="domcontentloaded")
                expect(self.page.locator('.side-nav a[href="#home"]')).to_have_attribute(
                    "aria-current", "location")
                canvas = self.page.locator("#hero-mesh")
                expect(canvas).to_be_visible()
                self.page.wait_for_function("""() => {
                    const canvas = document.querySelector('#hero-mesh');
                    if (!canvas || !canvas.width || !canvas.height) return false;
                    const ctx = canvas.getContext('2d');
                    if (!ctx) return false;
                    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
                    for (let i = 3; i < pixels.length; i += 4) {
                        if (pixels[i] > 0) return true;
                    }
                    return false;
                }""")
                self.page.locator('.side-nav a[href="#about"]').click()
                expect(self.page.locator('.side-nav a[href="#about"]')).to_have_attribute(
                    "aria-current", "location")
                expect(self.page.locator(".side-nav a.active")).to_have_count(1)
                self.assertEqual(errors, [])
            finally:
                self.page.remove_listener("pageerror", record)
