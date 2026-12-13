const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT_DIR = process.cwd();

test('Category Structure & Search System Suite', async (t) => {
    await t.test('All 6 category files exist and are non-empty', () => {
        const expectedFiles = [
            'category-gis.html',
            'category-games.html',
            'category-science.html',
            'category-logic.html',
            'category-ai.html',
            'category-tools.html'
        ];

        for (const file of expectedFiles) {
            const filePath = path.join(ROOT_DIR, file);
            assert.ok(fs.existsSync(filePath), `File ${file} should exist`);
            const stat = fs.statSync(filePath);
            assert.ok(stat.size > 1000, `File ${file} should be non-trivial (>1000 bytes)`);
        }
    });

    await t.test('Category files item count integrity (TH & EN parity)', () => {
        const expectedCounts = {
            'category-gis.html': 2,
            'category-gis-en.html': 2,
            'category-games.html': 7,
            'category-games-en.html': 7,
            'category-science.html': 15,
            'category-science-en.html': 15,
            'category-logic.html': 16,
            'category-logic-en.html': 16,
            'category-ai.html': 2,
            'category-ai-en.html': 2,
            'category-tools.html': 8,
            'category-tools-en.html': 8
        };

        for (const [file, expectedCount] of Object.entries(expectedCounts)) {
            const content = fs.readFileSync(path.join(ROOT_DIR, file), 'utf-8');
            const matches = content.match(/data-category="[^"]+"/g) || [];
            assert.equal(matches.length, expectedCount, `${file} should have exactly ${expectedCount} items, found ${matches.length}`);
        }
    });

    await t.test('All category files have standardized category-empty and filterCategoryCards', () => {
        const categoryFiles = [
            'category-gis.html',
            'category-games.html',
            'category-science.html',
            'category-logic.html',
            'category-ai.html',
            'category-tools.html'
        ];

        for (const file of categoryFiles) {
            const content = fs.readFileSync(path.join(ROOT_DIR, file), 'utf-8');
            assert.ok(content.includes('id="category-empty"'), `${file} must contain id="category-empty"`);
            assert.ok(content.includes('filterCategoryCards'), `${file} must contain filterCategoryCards function`);
            assert.ok(content.includes('id="category-search"'), `${file} must contain search input`);
        }
    });

    await t.test('index.html contains 12 highlights, 6 portal cards, and no duplicate hub', () => {
        const content = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf-8');
        
        // Count cards in games-grid
        const cardMatches = content.match(/data-category="[^"]+"/g) || [];
        assert.equal(cardMatches.length, 12, `index.html should have exactly 12 curated cards, found ${cardMatches.length}`);

        // Verify categories represented in cards
        const gisCount = (content.match(/data-category="gis"/g) || []).length;
        const gamesCount = (content.match(/data-category="games"/g) || []).length;
        const sciCount = (content.match(/data-category="science"/g) || []).length;
        const logicCount = (content.match(/data-category="logic"/g) || []).length;
        const aiCount = (content.match(/data-category="ai"/g) || []).length;
        const toolsCount = (content.match(/data-category="tools"/g) || []).length;

        assert.equal(gisCount, 1, 'index.html should have 1 GIS card');
        assert.equal(gamesCount, 1, 'index.html should have 1 Games card');
        assert.equal(sciCount, 4, 'index.html should have 4 Science cards');
        assert.equal(logicCount, 2, 'index.html should have 2 Logic cards');
        assert.equal(aiCount, 2, 'index.html should have 2 AI cards');
        assert.equal(toolsCount, 2, 'index.html should have 2 Tools cards');

        // Check 6 portal links exist
        assert.ok(content.includes('href="category-gis.html"'), 'index.html should link to category-gis.html');
        assert.ok(content.includes('href="category-games.html"'), 'index.html should link to category-games.html');
        assert.ok(content.includes('href="category-science.html"'), 'index.html should link to category-science.html');
        assert.ok(content.includes('href="category-logic.html"'), 'index.html should link to category-logic.html');
        assert.ok(content.includes('href="category-ai.html"'), 'index.html should link to category-ai.html');
        assert.ok(content.includes('href="category-tools.html"'), 'index.html should link to category-tools.html');

        // Duplicate hub check
        assert.ok(!content.includes('id="category-portal-hub"'), 'index.html should not contain obsolete duplicate #category-portal-hub');

        // Check empty state fallback has category links
        assert.ok(content.includes('id="innovations-empty"'), 'index.html must have #innovations-empty');
    });

    await t.test('index-en.html contains 12 highlights, 6 portal cards, and 1:1 parity with index.html', () => {
        const content = fs.readFileSync(path.join(ROOT_DIR, 'index-en.html'), 'utf-8');
        
        const cardMatches = content.match(/data-category="[^"]+"/g) || [];
        assert.equal(cardMatches.length, 12, `index-en.html should have exactly 12 curated cards, found ${cardMatches.length}`);

        assert.ok(content.includes('href="category-gis-en.html"'), 'index-en.html should link to category-gis-en.html');
        assert.ok(content.includes('href="category-games-en.html"'), 'index-en.html should link to category-games-en.html');
        assert.ok(content.includes('href="category-science-en.html"'), 'index-en.html should link to category-science-en.html');
        assert.ok(content.includes('href="category-logic-en.html"'), 'index-en.html should link to category-logic-en.html');
        assert.ok(content.includes('href="category-ai-en.html"'), 'index-en.html should link to category-ai-en.html');
        assert.ok(content.includes('href="category-tools-en.html"'), 'index-en.html should link to category-tools-en.html');

        assert.ok(!content.includes('id="category-portal-hub"'), 'index-en.html should not contain obsolete duplicate #category-portal-hub');
        assert.ok(!content.includes('id="about"'), 'index-en.html should not embed duplicate #about section on homepage');
        assert.ok(content.includes('id="innovations-empty"'), 'index-en.html must have #innovations-empty');
    });

    await t.test('Search data contains all 6 category hubs and key applications in TH and EN', () => {
        const searchDataCode = fs.readFileSync(path.join(ROOT_DIR, 'assets/js/search-data.js'), 'utf-8');
        let parsedData;
        const fakeGlobal = {};
        eval(searchDataCode.replace('const searchData', 'fakeGlobal.searchData'));
        parsedData = fakeGlobal.searchData;

        assert.ok(parsedData && parsedData.th && parsedData.en, 'searchData must define th and en collections');

        const thUrls = new Set(parsedData.th.map(i => i.url));
        const enUrls = new Set(parsedData.en.map(i => i.url));

        const requiredThUrls = [
            './category-gis.html',
            './category-games.html',
            './category-science.html',
            './category-logic.html',
            './category-ai.html',
            './category-tools.html',
            './applications/roller-coaster/index.html',
            './projects/bangkokflood/index.html',
            './projects/rainthailand/index.html',
            './projects/sliding-puzzle/index.html',
            './projects/spot-the-difference/index.html',
            './sitemap.html'
        ];
        const requiredEnUrls = [
            './category-gis-en.html',
            './category-games-en.html',
            './category-science-en.html',
            './category-logic-en.html',
            './category-ai-en.html',
            './category-tools-en.html',
            './sitemap-en.html'
        ];

        for (const u of requiredThUrls) {
            assert.ok(thUrls.has(u), `searchData.th should contain URL: ${u}`);
        }
        for (const u of requiredEnUrls) {
            assert.ok(enUrls.has(u), `searchData.en should contain URL: ${u}`);
        }
    });

    await t.test('Sitemap and discovery files contain category-gis.html and roller-coaster', () => {
        const sitemapHtml = fs.readFileSync(path.join(ROOT_DIR, 'sitemap.html'), 'utf-8');
        const sitemapXml = fs.readFileSync(path.join(ROOT_DIR, 'sitemap.xml'), 'utf-8');
        const llmsTxt = fs.readFileSync(path.join(ROOT_DIR, 'llms.txt'), 'utf-8');

        assert.ok(sitemapHtml.includes('category-gis.html'), 'sitemap.html must reference category-gis.html');
        assert.ok(sitemapXml.includes('category-gis.html'), 'sitemap.xml must reference category-gis.html');
        assert.ok(llmsTxt.includes('category-gis.html'), 'llms.txt must reference category-gis.html');

        assert.ok(sitemapHtml.includes('applications/roller-coaster/index.html'), 'sitemap.html must reference roller-coaster');
        assert.ok(sitemapXml.includes('applications/roller-coaster/index.html'), 'sitemap.xml must reference roller-coaster');
    });
});
