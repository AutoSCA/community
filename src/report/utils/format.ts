import { t, type Locale } from '../locales';

export function formatRepoName(url: string): string {
  return String(url || '')
    .trim()
    .replace(/^https?:\/\/(www\.)?github\.com\//i, '')
    .replace(/\.git$/i, '')
    .replace(/\/+$/, '');
}

export function cleanReportFileList(files?: string[] | null): string[] {
  const normalized = (files ?? []).filter(Boolean).map((f) => String(f).split('\\').join('/').replace(/^\.\//, ''));
  const relatives = normalized.filter((f) => !/^(?:[A-Za-z]:\/|\/)/.test(f));
  return [
    ...new Set(
      normalized.map((file) => {
        if (!/^(?:[A-Za-z]:\/|\/)/.test(file)) return file;
        const matched = relatives.find((rel) => file.endsWith(`/${rel}`));
        return matched ?? (file.split('/').pop() || file);
      })
    ),
  ];
}

export function compareSemverDesc(a: string, b: string): number {
  const pa = String(a)
    .replace(/^v/i, '')
    .split(/[.-]/)
    .map((x) => (Number.isNaN(Number(x)) ? x : Number(x)));
  const pb = String(b)
    .replace(/^v/i, '')
    .split(/[.-]/)
    .map((x) => (Number.isNaN(Number(x)) ? x : Number(x)));
  for (let i = 0; i < Math.max(pa.length, pb.length); i += 1) {
    const va = pa[i] ?? 0;
    const vb = pb[i] ?? 0;
    if (va === vb) continue;
    if (typeof va === 'number' && typeof vb === 'number') return vb - va;
    return String(vb).localeCompare(String(va));
  }
  return 0;
}

export function pickRecommendedFixes(
  fixedVersions?: string[] | null,
  installedVersion?: string | null,
  locale?: Locale
): string[] {
  const uniqueFixes = [...new Set((fixedVersions ?? []).filter(Boolean))];
  if (uniqueFixes.length === 0) return [];
  const installedMajor = String(installedVersion ?? '').replace(/^v/i, '').split('.')[0];
  const sameMajor = uniqueFixes
    .filter((v) => String(v).replace(/^v/i, '').split('.')[0] === installedMajor)
    .sort(compareSemverDesc);
  if (sameMajor.length > 0) return [t('report.version.orAbove', { version: sameMajor[0] }, locale)];

  const byMajor = new Map<string, string>();
  for (const v of uniqueFixes.sort(compareSemverDesc)) {
    const major = String(v).replace(/^v/i, '').split('.')[0];
    if (!byMajor.has(major)) byMajor.set(major, v);
  }
  return [...byMajor.values()].slice(0, 2).map((v) => t('report.version.orAbove', { version: v }, locale));
}
