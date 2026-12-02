import { getCollection } from 'astro:content';
import { airports, rankOf, fullName, hostOf } from '../data/airports';
import { faqs } from '../data/faq';
import { summaryLine, plansOf, profileOf } from '../data/plans';
import { coupons } from '../data/coupons';
import { rankings } from '../data/rankings';
import { categories } from '../data/categories';

const strip = (md: string) =>
  md
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[#>*`|_-]{1,}/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

export async function GET() {
  const guides = (await getCollection('guides')).sort((a, b) => a.data.order - b.data.order);
  const docs: any[] = [];

  airports.forEach((a) => {
    const r = rankOf(a);
    docs.push({
      k: 'brand',
      o: a.id,
      t: fullName(a),
      u: `/airports/${a.slug}/`,
      a: [a.name, a.en, ...a.aliases].filter(Boolean).join('|'),
      s: `${r ? `核心推荐榜第 ${r} 位 · ` : ''}${summaryLine(a.slug)}${coupons[a.slug] ? ` · 优惠码 ${coupons[a.slug].code}` : ''}（历史参考，实测待更新）`,
      b: `${fullName(a)} ${a.aliases.join(' ')} 机场品牌 套餐 价格 优惠码 ${coupons[a.slug]?.code ?? ''} ${plansOf(a.slug).map((p) => p.planName).join(' ')} ${profileOf(a.slug).lineTypes.join(' ')} ${profileOf(a.slug).regions.join(' ')}`,
    });
  });

  guides.forEach((g) => {
    docs.push({ k: 'guide', o: g.data.order, t: g.data.title, u: `/guides/${g.id}/`, a: g.data.keyword, s: g.data.summary, b: strip(g.body ?? '') });
  });

  const pages = [
    { t: '机场怎么选？2026 机场购买指南（首页）', u: '/', s: '机场购买指南、套餐选择、预算与流量筛选、优惠码与避坑。', b: '机场怎么选 机场优选 机场购买指南 机场套餐怎么选 核心推荐榜 灵动云 暮光加速 微风网络 飞猫云 大佬云 飞V 浪网 按预算选择机场 流量计算器 套餐比较 优惠码' },
    { t: '34 家机场优选目录', u: '/airports/', s: '收录 34 家机场品牌，提供名称搜索、筛选与注册入口。', b: '机场目录 机场推荐 品牌资料库 注册入口 推广链接' },
    { t: '机场套餐价格对比', u: '/prices/', s: '同周期每 GB 成本、多品牌对比、月付年付与续费升级计算。', b: '机场套餐价格 月付 年付 一次性流量包 每GB价格 便宜机场 性价比机场 计算器' },
    { t: '机场排行榜 2026（按价格规则）', u: '/rankings/', s: '百元内年付每 GB 成本、年付入门价、年付月均等六个规则榜单，非测速。', b: '机场排行榜 排名 便宜机场 性价比 ' + rankings.map((r) => r.title + ' ' + r.rows.slice(0, 5).map((x) => x.airport.name).join(' ')).join(' ') },
    { t: '机场优惠码汇总 2026', u: '/coupons/', s: '34 家机场优惠码一览与折扣计算器，以结算页为准。', b: '优惠码 机场优惠码怎么用 折扣码 折扣计算器 优惠 ' + airports.map((a) => `${a.name}优惠码 ${coupons[a.slug]?.code ?? ''}`).join(' ') },
    { t: '更新记录', u: '/updates/', s: '资料与页面变更日志。', b: '更新记录 更新日期 变更 日志 实测 待更新' },
    ...categories.map((c) => ({ t: `${c.name}文章专区`, u: `/guides/category/${c.slug}/`, s: c.desc.slice(0, 60), b: `${c.name} ${c.flavor} 分类 专区 文章` })),
    { t: '机场流量怎么选：按预算选择机场', u: '/budget-guide/', s: '流量计算器、预算反推每 GB 成本与按场景匹配。', b: '机场流量怎么选 预算 流量估算 场景 设备数 性价比机场 便宜机场 月付 年付 视频清晰度' },
    { t: '机场选购指南：机场套餐怎么选', u: '/selection-guide/', s: '六步判断一个机场套餐值不值得买。', b: '选购指南 机场套餐怎么选 机场推荐 线路 客户端 条款 退款 试用' },
    { t: '机场购买指南：机场怎么买', u: '/buying-guide/', s: '从选套餐、官网注册下单、填优惠码到导入订阅的购买步骤，附购买前检查清单。', b: '机场怎么买 机场购买指南 机场官网购买套餐 机场购买注意事项 购买步骤 注册 下单 付款 订阅链接 检查清单 避坑' },
    { t: '一次性流量包对比', u: '/traffic-packages/', s: '不按月清零的不限时流量包价格与每 GB 成本。', b: '流量包 一次性流量包 不限时流量 机场流量包 每GB成本 备用' },
    { t: '设备数量与客户端指南', u: '/device-guide/', s: '34 家机场的设备数量政策、客户端方式与设备筛选。', b: '设备数量 几台设备 不限设备 客户端 订阅链接 Clash 小火箭 v2rayN 官方客户端 家庭共用' },
    { t: '评选与套餐计算方法', u: '/methodology/', s: '编辑精选顺序、价格计算口径与数据核验规则。', b: '比较方法 编辑精选 测速排名 已核验 未核验 飞V firefly 不同品牌 大佬云 大哥云' },
    { t: '常见问题 FAQ', u: '/faq/', s: '预算、套餐、线路与使用疑问解答。', b: faqs.map((f) => f.q + ' ' + f.a).join(' ') },
    { t: '关于机场优选', u: '/about/', s: '本站定位、做什么和不做什么。', b: '关于 机场优选 独立 选购 博客' },
    { t: '推广关系说明', u: '/affiliate-disclosure/', s: '本站如何获得收入，以及推广关系对内容的影响。', b: '推广 佣金 sponsored nofollow 注册链接 非官方' },
    { t: '隐私政策', u: '/privacy/', s: '本站收集什么、不收集什么。', b: '隐私 cookie 日志 第三方链接' },
  ];
  pages.forEach((p, i) => docs.push({ k: 'page', o: i, a: '', ...p }));

  return new Response(JSON.stringify(docs), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
