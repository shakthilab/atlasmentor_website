import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo';
import { getAllGuides } from '@/lib/guides';

interface ScrapedPageData {
  canonical?: string;
  robots?: string;
}

function readPageData(filePath: string): ScrapedPageData | null {
  if (!fs.existsSync(filePath)) return null;
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function isIndexable(data: ScrapedPageData | null): boolean {
  return !data?.robots?.includes('noindex');
}

// lastmod must reflect when a page's content actually changed. File mtimes
// on the build machine are just the checkout time (every URL previously got
// the same build timestamp), so Google learns to ignore the field. Use each
// data file's last git commit instead, read in one `git log` pass. If full
// history isn't available (no git, or a shallow clone where untouched files
// would wrongly show the shallow-boundary date), omit lastmod entirely.
let gitDates: Map<string, Date> | null | undefined;
function loadGitDates(): Map<string, Date> | null {
  if (gitDates !== undefined) return gitDates;
  gitDates = null;
  try {
    const opts = { cwd: process.cwd(), encoding: 'utf8' as const, stdio: ['ignore', 'pipe', 'ignore'] as ['ignore', 'pipe', 'ignore'] };
    if (execFileSync('git', ['rev-parse', '--is-shallow-repository'], opts).trim() !== 'false') return null;
    const out = execFileSync('git', ['log', '--format=%x00%cI', '--name-only', '--', 'data/pages'], { ...opts, maxBuffer: 64 * 1024 * 1024 });
    const map = new Map<string, Date>();
    for (const commit of out.split('\0').slice(1)) {
      const [date, ...files] = commit.trim().split('\n');
      for (const f of files) if (f && !map.has(f)) map.set(f, new Date(date));
    }
    gitDates = map;
  } catch {
    gitDates = null;
  }
  return gitDates;
}

function getFileLastModified(filePath: string): Date | undefined {
  return loadGitDates()?.get(path.relative(process.cwd(), filePath).split(path.sep).join('/'));
}

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];

  const indexFile = path.join(process.cwd(), 'data/pages/index.json');
  const homepageData = readPageData(indexFile);
  if (isIndexable(homepageData)) {
    entries.push({
      url: homepageData?.canonical || `${SITE_URL}/`,
      lastModified: getFileLastModified(indexFile),
      changeFrequency: 'weekly',
      priority: 1
    });
  }

  // Top-level pillar/hub pages (e.g. "study-mbbs-in-georgia-for-indian-students",
  // "mbbs-abroad") sit one level higher in the site's own information
  // architecture than an individual university page, so they carry more
  // internal link equity from global nav and deserve a higher sitemap
  // priority than a leaf-level university page.
  const HUB_SLUG_PATTERN = /^study-mbbs-in-.+-for-indian-students$/;
  const HUB_SLUGS = new Set(['mbbs-abroad', 'contact-us']);
  const LEGAL_SLUGS = new Set(['privacy-policy', 'terms-of-service', 'cookie-policy']);

  const pagesDir = path.join(process.cwd(), 'data/pages');
  for (const file of fs.readdirSync(pagesDir)) {
    if (!file.endsWith('.json') || file === 'index.json') continue;
    const slug = file.replace('.json', '');
    const filePath = path.join(pagesDir, file);
    const data = readPageData(filePath);
    if (isIndexable(data)) {
      const isHub = HUB_SLUG_PATTERN.test(slug) || HUB_SLUGS.has(slug);
      const isLegal = LEGAL_SLUGS.has(slug);
      entries.push({
        url: data?.canonical || `${SITE_URL}/${slug}/`,
        lastModified: getFileLastModified(filePath),
        changeFrequency: isLegal ? 'yearly' : 'weekly',
        priority: isLegal ? 0.3 : isHub ? 0.9 : 0.8
      });
    }
  }

  const countryDir = path.join(process.cwd(), 'data/pages/mbbs-university');
  if (fs.existsSync(countryDir)) {
    for (const file of fs.readdirSync(countryDir)) {
      if (!file.endsWith('.json')) continue;
      const country = file.replace('.json', '');
      const filePath = path.join(countryDir, file);
      const data = readPageData(filePath);
      if (isIndexable(data)) {
        entries.push({
          url: data?.canonical || `${SITE_URL}/mbbs-university/${country}/`,
          lastModified: getFileLastModified(filePath),
          // Country directory pages are a hub one level above individual
          // university pages in the site's IA (see comment above).
          changeFrequency: 'weekly',
          priority: 0.9
        });
      }
    }
  }

  // Guides (/blog/): the index plus one entry per data/guides file. Their
  // own dateModified field is the content date, so use it for lastmod.
  const guides = getAllGuides();
  if (guides.length > 0) {
    entries.push({ url: `${SITE_URL}/blog/`, changeFrequency: 'weekly', priority: 0.8 });
    for (const g of guides) {
      entries.push({
        url: `${SITE_URL}/blog/${g.slug}/`,
        lastModified: new Date(g.dateModified),
        changeFrequency: 'monthly',
        priority: 0.8,
      });
    }
  }

  return entries;
}
