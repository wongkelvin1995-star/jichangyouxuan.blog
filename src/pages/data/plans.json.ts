/**
 * 选购工具的数据接口：/data/plans.json（构建时生成，内容与价格表同源）。
 * 首页与各工具页的脚本（/js/tools.js）读取它；数字一律来自 profiles.json / coupons.ts / policies.ts，不另外编写。
 */
import { airports, rankOf } from '../../data/airports';
import { plansOf, profileOf, isCustom, planStats } from '../../data/plans';
import { couponPrice } from '../../data/pricing';
import { coupons } from '../../data/coupons';
import { policyOf } from '../../data/policies';
import { SITE } from '../../data/site';

const periodCode: Record<string, string> = { monthly: 'm', quarterly: 'q', 'half-year': 'h', yearly: 'y', 'two-year': 't', 'three-year': 'T', 'one-time': 'o' };

export async function GET() {
  const brands = airports.map((a) => {
    const pr = profileOf(a.slug);
    const po = policyOf(a.slug);
    const c = coupons[a.slug];
    return {
      s: a.slug,
      n: a.name,
      en: a.en,
      r: rankOf(a),
      u: a.url,
      // 资料级别：v 已核对（站长官网截图）· o 官网资料整理 · h 历史参考
      src: pr.verifiedBy ? 'v' : pr.sourceType === 'official' ? 'o' : 'h',
      d: po.device,
      dm: po.maxDevices ?? null,
      dn: po.deviceNote,
      c: po.client,
      cn: po.clientNote,
      rf: po.refund,
      mu: po.multiplier,
      code: c?.code ?? '',
      disc: c?.discount ?? null,
      ex: c?.excludeLabel ?? '',
      exn: c?.excludeNote ?? '',
      // 资料里与补流量有关的原话（重置包、付费重置、加油包），只作展示
      rs: pr.limits.filter((l) => /重置包|付费重置|加油包|续费重置/.test(l)).concat(plansOf(a.slug).map((p) => p.note).filter((n) => /续费重置/.test(n))).filter((v, i, arr) => arr.indexOf(v) === i),
      line: pr.lineTypes.slice(0, 2).join('、'),
      fit: pr.suitableFor[0] ?? '',
      // [套餐名, 周期, 价格, 每月流量|null, 周期总流量, 定制档 0/1, 用码后价格|null]
      p: plansOf(a.slug).map((p) => [p.planName, periodCode[p.period], p.priceCny, p.gbPerMonth, p.trafficGbPerPeriod, isCustom(p) ? 1 : 0, couponPrice(p)]),
    };
  });
  const body = { ref: SITE.referenceDate, checked: SITE.dataCheckedOn, verified: planStats.verifiedBrands, total: planStats.total, brands };
  return new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
