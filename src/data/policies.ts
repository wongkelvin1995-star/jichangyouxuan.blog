/**
 * 各品牌的设备、客户端、退款与倍率政策（结构化摘要）。
 * 内容全部摘自 profiles.json 的 limits / clients（站长核对或 2026-10-20 历史参考），灵动云另参考官方站点 2026-11-01 的说明；
 * 没有资料的一律写「未写明」，不做推测。设备筛选器、设备指南页和文章都读这里。
 */
export type DevicePolicy = 'unlimited' | 'limited' | 'partial' | 'conflict' | 'unknown';
export type ClientMode = 'subscription' | 'app' | 'both' | 'conflict' | 'unknown';
export type RefundPolicy = 'stated' | 'partial' | 'unstated';
export type Multiplier = '1x' | '1x-partial' | 'unknown';
export interface Policy { device: DevicePolicy; deviceNote: string; maxDevices?: number; client: ClientMode; clientNote: string; refund: RefundPolicy; refundNote: string; multiplier: Multiplier }

export const policies: Record<string, Policy> = {
  'lingdongyun': { device: 'unlimited', deviceNote: '全部套餐不限设备数量，各设备共用流量', client: 'subscription', clientNote: '订阅链接（Clash / 通用 / 小火箭）开通后向在线客服或工单领取', refund: 'stated', refundNote: '服务条款：服务生效前或符合平台退款指引时，可通过工单申请', multiplier: '1x' },
  'muguang-jiasu': { device: 'unknown', deviceNote: '资料未写明设备数', client: 'subscription', clientNote: '通用订阅：Clash 系、Shadowrocket、v2rayN 等', refund: 'stated', refundNote: '服务商称提供退款，未写明退款窗口与扣费方式', multiplier: 'unknown' },
  'breezenet': { device: 'unlimited', deviceNote: '标注不限同时在线设备', client: 'app', clientNote: '据公开资料，2026 年 10 月起新订单只能用官方专属客户端', refund: 'unstated', refundNote: '资料未说明', multiplier: 'unknown' },
  'feimaoyun': { device: 'unlimited', deviceNote: '标注不限设备数', client: 'both', clientNote: '自研客户端，也提供通用订阅（Clash 系、Shadowrocket、v2rayN、Stash）', refund: 'unstated', refundNote: '资料未说明', multiplier: 'unknown' },
  'dalaoyun': { device: 'unknown', deviceNote: '资料未写明设备数', client: 'subscription', clientNote: '订阅可导入主流客户端（公开测评描述）', refund: 'unstated', refundNote: '资料未说明', multiplier: 'unknown' },
  'flyv': { device: 'unlimited', deviceNote: '套餐页标注不限同时在线设备数', client: 'subscription', clientNote: 'Shadowsocks 兼容客户端（Clash、Shadowrocket、v2rayN 等）', refund: 'unstated', refundNote: '套餐页未写明退款与试用条款', multiplier: '1x' },
  'wavenet': { device: 'unknown', deviceNote: '官网未列明设备数', client: 'unknown', clientNote: '资料列出 Windows 10+、macOS 10.15+、iOS 12.0+，未写明订阅方式', refund: 'unstated', refundNote: '资料未说明', multiplier: '1x' },
  'yinxingren': { device: 'unknown', deviceNote: '资料未写明设备数', client: 'subscription', clientNote: 'Clash、Shadowrocket（通用订阅需联系客服）', refund: 'stated', refundNote: '服务商称支持不满意退款，适用范围以条款为准', multiplier: 'unknown' },
  'laddercloud': { device: 'unknown', deviceNote: '资料未写明设备数', client: 'both', clientNote: '自研全平台 App，也提供通用订阅（Clash、Shadowrocket、sing-box）', refund: 'unstated', refundNote: '资料未说明', multiplier: 'unknown' },
  'wuyou': { device: 'unknown', deviceNote: '资料未写明设备数（支持 iOS、Android、Windows、macOS）', client: 'app', clientNote: '据公开资料，2026 年 10 月起新订单只能用官方专属客户端', refund: 'unstated', refundNote: '资料未说明', multiplier: 'unknown' },
  'firefly': { device: 'unlimited', deviceNote: '据公开资料，不限客户端及设备数量', client: 'app', clientNote: '据公开资料，2026 年 10 月起新订单只能用官方专属客户端', refund: 'unstated', refundNote: '资料未说明', multiplier: 'unknown' },
  'quanqiuyun': { device: 'partial', deviceNote: '入门与高端方案标注不限设备，其余方案未写明', client: 'subscription', clientNote: 'Clash Verge Rev、Shadowrocket、v2rayN', refund: 'unstated', refundNote: '资料未说明', multiplier: '1x-partial' },
  'v2yun': { device: 'unlimited', deviceNote: '标注不限设备', client: 'subscription', clientNote: '兼容 VLESS 的客户端；Shadowrocket（服务商提供下载账号）', refund: 'unstated', refundNote: '资料未说明', multiplier: '1x' },
  'lingmao': { device: 'unknown', deviceNote: '资料未写明设备数', client: 'app', clientNote: '据公开资料，2026 年 10 月起新订单只能用官方专属客户端', refund: 'unstated', refundNote: '资料未说明', multiplier: 'unknown' },
  'sogoyun': { device: 'unknown', deviceNote: '资料只写支持 iOS、macOS、Android、Windows、Linux，未写设备数', client: 'conflict', clientNote: '说法不一：有资料列出自研客户端及 Shadowrocket、Clash，也有资料称第三方客户端不可用', refund: 'unstated', refundNote: '资料未说明', multiplier: '1x' },
  'flashleap': { device: 'unknown', deviceNote: '资料未写明设备数', client: 'app', clientNote: '据公开资料，2026 年 10 月起新订单只能用官方专属客户端', refund: 'unstated', refundNote: '资料未说明', multiplier: '1x' },
  'stardream': { device: 'unknown', deviceNote: '资料未写明设备数', client: 'subscription', clientNote: 'Clash、Clash Meta、sing-box', refund: 'unstated', refundNote: '资料未说明', multiplier: 'unknown' },
  'lightspeed': { device: 'unknown', deviceNote: '资料未写明设备数', client: 'subscription', clientNote: 'Clash、Clash Meta、sing-box', refund: 'partial', refundNote: '据公开资料，部分特殊商品不支持退款', multiplier: 'unknown' },
  'u1s1': { device: 'unlimited', deviceNote: '标注不限设备（不等于不限流量）', client: 'subscription', clientNote: '兼容 SS 的客户端；Shadowrocket（服务商提供下载账号）', refund: 'unstated', refundNote: '资料未说明', multiplier: 'unknown' },
  'jilianyun': { device: 'unlimited', deviceNote: '不限制在线客户端数量', client: 'unknown', clientNote: '资料列出 iOS、Android、macOS，未写明订阅方式', refund: 'unstated', refundNote: '资料未说明', multiplier: 'unknown' },
  'guangnianti': { device: 'unknown', deviceNote: '资料提醒购买前核对同时在线设备数', client: 'subscription', clientNote: '通用订阅，可导入 Clash、Shadowrocket、v2rayN 等', refund: 'unstated', refundNote: '资料未说明', multiplier: 'unknown' },
  'yuzhouyun': { device: 'unknown', deviceNote: '资料未写明设备数', client: 'subscription', clientNote: 'Clash、Clash Meta、sing-box', refund: 'unstated', refundNote: '资料未说明', multiplier: 'unknown' },
  'ermaoyun': { device: 'unknown', deviceNote: '资料未写明设备数', client: 'subscription', clientNote: 'Clash、Clash Meta、sing-box', refund: 'unstated', refundNote: '资料未说明', multiplier: 'unknown' },
  'yifanyun': { device: 'unknown', deviceNote: '资料未写明设备数', client: 'both', clientNote: '自研客户端，也可用 Clash、sing-box', refund: 'unstated', refundNote: '资料未说明', multiplier: 'unknown' },
  'edgenova': { device: 'unlimited', deviceNote: '标注不限设备数量', client: 'subscription', clientNote: 'Clash、Clash Meta、sing-box', refund: 'unstated', refundNote: '资料未说明', multiplier: '1x' },
  'kexinyun': { device: 'unknown', deviceNote: '资料未写明设备数', client: 'subscription', clientNote: '通用订阅，可导入 Clash、Shadowrocket、v2rayN 等', refund: 'unstated', refundNote: '资料未说明', multiplier: 'unknown' },
  'sujie': { device: 'unknown', deviceNote: '资料未写明设备数', client: 'subscription', clientNote: 'Clash、Clash Meta、sing-box', refund: 'unstated', refundNote: '资料未说明', multiplier: 'unknown' },
  'kuaili': { device: 'unknown', deviceNote: '资料未写明设备数', client: 'subscription', clientNote: 'Clash、Clash Meta、sing-box', refund: 'unstated', refundNote: '资料未说明', multiplier: 'unknown' },
  'kuajie': { device: 'unlimited', deviceNote: '全部套餐不限设备登录数', client: 'app', clientNote: '据公开资料，2026 年 10 月起新订单只能用官方专属客户端', refund: 'unstated', refundNote: '资料未说明', multiplier: '1x' },
  'liulianyun': { device: 'unlimited', deviceNote: '标注不限设备', client: 'subscription', clientNote: '通用订阅，可导入 Clash Verge Rev、Shadowrocket、Clash Meta for Android 等（公开测评）', refund: 'unstated', refundNote: '资料未说明', multiplier: 'unknown' },
  'shandianyun': { device: 'unlimited', deviceNote: '标注不限设备', client: 'app', clientNote: '自研客户端', refund: 'unstated', refundNote: '资料未说明', multiplier: 'unknown' },
  'huanqiuyun': { device: 'limited', deviceNote: '按套餐限制：学生/轻享 3 台、畅游 5 台、尊享 10 台、随行包 5 台、灵活包 8 台', maxDevices: 10, client: 'subscription', clientNote: '兼容 VLESS 的客户端', refund: 'unstated', refundNote: '资料未说明', multiplier: 'unknown' },
  'shenxingyun': { device: 'unlimited', deviceNote: '标注不限设备', client: 'both', clientNote: '自研客户端，也提供通用订阅（需联系客服）', refund: 'unstated', refundNote: '资料未说明', multiplier: 'unknown' },
  'yunjieyun': { device: 'conflict', deviceNote: '说法不一：有资料标注不限设备，也有测评列出 2–5 台（按套餐不同）', client: 'subscription', clientNote: '通用订阅，可导入 Clash Verge Rev、Shadowrocket、Clash Meta for Android 等（公开测评）', refund: 'unstated', refundNote: '资料未说明', multiplier: '1x' },
};

export const deviceLabel: Record<DevicePolicy, string> = { unlimited: '不限设备', limited: '按套餐限制台数', partial: '部分套餐不限', conflict: '资料说法不一', unknown: '资料未写明' };
export const clientLabel: Record<ClientMode, string> = { subscription: '订阅链接（第三方客户端）', app: '官方专属客户端', both: '自有客户端 + 订阅链接', conflict: '资料说法不一', unknown: '资料未写明' };
export const refundLabel: Record<RefundPolicy, string> = { stated: '写明可申请退款', partial: '部分商品不支持退款', unstated: '资料未说明退款规则' };
export const multiplierLabel: Record<Multiplier, string> = { '1x': '标注 1 倍率', '1x-partial': '部分套餐标注 1 倍率', unknown: '倍率未写明' };
export const policyOf = (slug: string): Policy => policies[slug];
