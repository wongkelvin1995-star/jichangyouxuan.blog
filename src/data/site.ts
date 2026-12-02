export const SITE = {
  name: '机场优选 2026',
  short: '机场优选',
  en: 'Jichang Youxuan',
  url: 'https://jichangyouxuan.blog',
  year: 2026,
  lang: 'zh-CN',
  /** 顶部图标链接：telegram 为站长频道；github 留空则不显示（填入仓库地址后自动出现） */
  telegram: 'https://t.me/+pl2ujC4m36U1NWM1',
  github: 'https://github.com/wongkelvin1995-star/jichangyouxuan.blog/issues/1',
  ogImage: '/og-default.png',
  /** 站点内容最近一次实质更新日期（用于页面展示与 sitemap lastmod） */
  updated: '2026-10-31',
  dataCheckedOn: '2026-10-31',
  /** 历史参考套餐资料的整理日期（来源站点标注） */
  referenceDate: '2026-10-20',
  /** 视觉风格：sticker 贴纸云朵 / jelly 果冻橘猫 / crayon 蜡笔橘子 / planet 星空 / budo 武道金色能量（当前） */
  style: 'budo',
  /** 可选：填写后会显示在「关于」「隐私」页面，用于读者反馈与纠错。留空则不显示。 */
  contactEmail: 'wongkelvin1995@gmail.com',
};

/**
 * 各静态页面正文最近一次真实变化的日期（sitemap lastmod 用）。
 * 规则：只有该页的文字 / 数据 / 链接真的改了才更新；换版式、改样式、改脚本不算。
 * 调整目录顺序或改品牌名称时，除了 brandTemplate，还要一起改 /、/airports/、/prices/、/coupons/；
 * 正文里写到品牌名的页面（如 /methodology/）也要改。
 */
export const PAGE_UPDATED: Record<string, string> = {
  '/': '2026-12-03',               // 首页改为机场购买决策指南：19 个栏目、核心推荐榜 12 家、选购工具
  '/rankings/': '2026-12-03',      // 精选标记改为核心推荐榜 12 家
  '/airports/': '2026-12-03',      // 核心推荐榜 12 家排在前面
  '/prices/': '2026-12-03',        // 新增多品牌对比、月付年付计算、续费升级比较；灵动云两年付 / 三年付按站长确认保留
  '/airports/firefly/': '2026-11-01', // 品牌名「飞为」改为 firefly
  '/coupons/': '2026-12-03',       // 新增优惠码折扣计算器；核心推荐榜 12 家
  couponsRegistered: '2026-10-30', // 34 家优惠码登记日（品牌页因此有新内容）
  brandTemplate: '2026-12-03',     // 品牌页显示核心推荐榜名次、设备与退款政策
  '/budget-guide/': '2026-12-03',  // 新增按设备数量与使用场景匹配
  '/selection-guide/': '2026-12-03',
  '/buying-guide/': '2026-12-03',  // 新增：机场购买指南与购买前检查清单
  '/traffic-packages/': '2026-12-03', // 新增：一次性流量包对比
  '/device-guide/': '2026-12-03',  // 新增：设备数量与客户端指南
  '/methodology/': '2026-11-01',   // 飞为改名 firefly；引用的文章标题同步更新
  '/faq/': '2026-12-03',           // 新增机场怎么选、怎么买、一个月多少钱等问题
  '/about/': '2026-11-01',         // 定位说明：不发布测速结果和速度排行榜
  '/affiliate-disclosure/': '2026-10-28',
  '/privacy/': '2026-10-31',       // 联系邮箱
};

export const NAV = [
  { href: '/', label: '首页' },
  { href: '/buying-guide/', label: '购买指南' },
  { href: '/airports/', label: '机场图鉴' },
  { href: '/prices/', label: '价格比较' },
  { href: '/rankings/', label: '排行榜' },
  { href: '/coupons/', label: '优惠码' },
  { href: '/budget-guide/', label: '按预算选' },
  { href: '/guides/', label: '文章' },
  { href: '/search/', label: '搜索' },
];

export const abs = (path: string) => new URL(path, SITE.url).href;

export const fmtDate = (d: Date | string) => {
  const x = typeof d === 'string' ? new Date(d) : d;
  return x.toISOString().slice(0, 10);
};
