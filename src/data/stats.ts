/**
 * 全站统计与工具默认结果：首页、FAQ、工具页的数字都从这里算，避免写死后过期。
 * 只读 profiles.json（经 plans.ts）、policies.ts、coupons.ts，不引入任何外部数字。
 */
import { airports, type Airport } from './airports';
import { plans, plansOf, isCustom, costPerGb, profileOf, startPlan, type Plan } from './plans';
import { policies, type DevicePolicy, type RefundPolicy, type ClientMode, type Multiplier } from './policies';

const med = (arr: number[]) => {
  if (!arr.length) return 0;
  const s = [...arr].sort((a, b) => a - b);
  const k = Math.floor((s.length - 1) / 2);
  return s.length % 2 ? s[k] : (s[k] + s[k + 1]) / 2;
};
const nameOf = (slug: string) => airports.find((a) => a.slug === slug)?.name ?? slug;
export const round2 = (n: number) => Math.round(n * 100) / 100;

/** 常规月付档（排除定制档） */
export const monthlyPlans = plans.filter((p) => p.period === 'monthly' && !isCustom(p) && p.gbPerMonth);

/** 每家的入门月付价（常规月付档里最便宜的一档） */
export const entryMonthly = (() => {
  const list = airports.map((a) => ({ a, p: startPlan(a.slug) })).filter((x) => x.p && x.p.period === 'monthly') as { a: Airport; p: Plan }[];
  const prices = list.map((x) => x.p.priceCny);
  return { list, count: list.length, min: Math.min(...prices), max: Math.max(...prices), median: med(prices) };
})();

/** 一次性（不限时）流量包 */
export const oneTimePacks = (() => {
  const list = plans.filter((p) => p.period === 'one-time').map((p) => ({ p, name: nameOf(p.airportSlug), gb: costPerGb(p) })).sort((x, y) => x.gb - y.gb);
  const per = list.map((x) => x.gb);
  return { list, count: list.length, brands: new Set(list.map((x) => x.p.airportSlug)).size, minPerGb: Math.min(...per), maxPerGb: Math.max(...per), medianPerGb: med(per) };
})();

/** 年付小包：百元级（≤ ¥130）的常规年付档 */
export const yearlySmall = plans.filter((p) => p.period === 'yearly' && !isCustom(p) && p.priceCny <= 130).sort((a, b) => a.priceCny - b.priceCny);

const countBy = <K extends string>(get: (slug: string) => K) => {
  const out = {} as Record<K, number>;
  airports.forEach((a) => { const k = get(a.slug); out[k] = (out[k] ?? 0) + 1; });
  return out;
};
export const deviceCounts = countBy<DevicePolicy>((s) => policies[s].device);
export const refundCounts = countBy<RefundPolicy>((s) => policies[s].refund);
export const clientCounts = countBy<ClientMode>((s) => policies[s].client);
export const multiplierCounts = countBy<Multiplier>((s) => policies[s].multiplier);

/** 资料来源分级：已核对（站长官网截图）· 官网资料整理 · 历史参考 */
export const sourceLevel = (slug: string): 'verified' | 'official' | 'reference' => {
  const pr = profileOf(slug);
  return pr.verifiedBy ? 'verified' : pr.sourceType === 'official' ? 'official' : 'reference';
};
export const sourceLabel = { verified: '已核对', official: '官网资料', reference: '历史参考' } as const;
export const sourceCounts = (() => {
  const out = { verified: [] as string[], official: [] as string[], reference: [] as string[] };
  airports.forEach((a) => out[sourceLevel(a.slug)].push(a.name));
  return out;
})();

/** 预算内每家流量最多的一档月付（灵动云放第一，其余按流量从多到少） */
export function budgetPicks(budget: number, minGb = 0) {
  const out: { a: Airport; p: Plan }[] = [];
  airports.forEach((a) => {
    const c = plansOf(a.slug).filter((p) => p.period === 'monthly' && !isCustom(p) && p.gbPerMonth && p.priceCny <= budget && p.gbPerMonth >= minGb)
      .sort((x, y) => y.gbPerMonth! - x.gbPerMonth! || x.priceCny - y.priceCny)[0];
    if (c) out.push({ a, p: c });
  });
  out.sort((x, y) => y.p.gbPerMonth! - x.p.gbPerMonth! || x.p.priceCny - y.p.priceCny);
  return pinLingdong(out);
}
/** 流量够用（≥ need GB/月）的月付里每家最便宜的一档 */
export function trafficPicks(need: number) {
  const out: { a: Airport; p: Plan }[] = [];
  airports.forEach((a) => {
    const c = plansOf(a.slug).filter((p) => p.period === 'monthly' && !isCustom(p) && p.gbPerMonth && p.gbPerMonth >= need)
      .sort((x, y) => x.priceCny - y.priceCny || y.gbPerMonth! - x.gbPerMonth!)[0];
    if (c) out.push({ a, p: c });
  });
  out.sort((x, y) => x.p.priceCny - y.p.priceCny || y.p.gbPerMonth! - x.p.gbPerMonth!);
  return pinLingdong(out);
}
function pinLingdong<T extends { a: Airport }>(list: T[]) {
  const i = list.findIndex((x) => x.a.slug === 'lingdongyun');
  if (i > 0) list.unshift(list.splice(i, 1)[0]);
  return list;
}
export const medianOf = med;

/** 月付 ×12 与年付对照（同名档位） */
export function cycleRows(slug: string) {
  const ps = plansOf(slug).filter((p) => !isCustom(p));
  return ps.filter((p) => p.period === 'monthly').sort((a, b) => a.priceCny - b.priceCny).map((m) => {
    const y = ps.find((x) => x.period === 'yearly' && x.planName === m.planName);
    return { name: m.planName, gb: m.gbPerMonth, monthly: m.priceCny, yearly: y?.priceCny ?? null, save: y ? round2(m.priceCny * 12 - y.priceCny) : null, breakEven: y ? round2(y.priceCny / m.priceCny) : null };
  }).filter((r) => r.yearly !== null);
}

/** 一档套餐可以用的付款周期（中文） */
export const periodsOf = (slug: string) => {
  const order = ['monthly', 'quarterly', 'half-year', 'yearly', 'two-year', 'three-year', 'one-time'];
  const label: Record<string, string> = { monthly: '月付', quarterly: '季付', 'half-year': '半年付', yearly: '年付', 'two-year': '两年付', 'three-year': '三年付', 'one-time': '流量包' };
  const have = new Set(plansOf(slug).map((p) => p.period));
  return order.filter((k) => have.has(k as Plan['period'])).map((k) => label[k]);
};
