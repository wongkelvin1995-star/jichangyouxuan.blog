import raw from './airports.json';

export interface Airport {
  id: number;
  slug: string;
  name: string;
  en: string;
  aliases: string[];
  /** 用户提供的原始推广入口，保持字符完整，不得改写 */
  url: string;
}

export const airports: Airport[] = raw as Airport[];

/**
 * 核心推荐榜：编辑精选展示顺序（站长指定，含推广合作因素），不是测速排名，也不随价格排序或筛选改变。
 * 目录（airports.json）的前 12 家与这里顺序一致；其余品牌保留在完整资料库里。
 */
export const CORE_SLUGS = ['lingdongyun', 'muguang-jiasu', 'breezenet', 'feimaoyun', 'dalaoyun', 'flyv', 'wavenet', 'yinxingren', 'laddercloud', 'wuyou', 'firefly', 'quanqiuyun'];
export const core: Airport[] = CORE_SLUGS.map((s) => airports.find((a) => a.slug === s)!);
/** 兼容旧写法：核心推荐榜的前 5 家 */
export const TOP5_SLUGS = CORE_SLUGS.slice(0, 5);
export const top5: Airport[] = core.slice(0, 5);
export const others: Airport[] = airports.filter((a) => !CORE_SLUGS.includes(a.slug));

/** 34 家品牌均有独立详细页，内容由 profiles.json 中的各自资料生成 */
export const DETAIL_SLUGS = airports.map((a) => a.slug);

export const fullName = (a: Airport) => (a.en ? `${a.name} ${a.en}` : a.name);
export const hostOf = (a: Airport) => new URL(a.url).host;
/** 核心推荐榜位置（1–12），不在榜内返回 0 */
export const rankOf = (a: Airport) => CORE_SLUGS.indexOf(a.slug) + 1;
export const getAirport = (slug: string) => airports.find((a) => a.slug === slug)!;
export const lingdong = getAirport('lingdongyun');
