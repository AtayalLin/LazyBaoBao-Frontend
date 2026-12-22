/**
 * 線上展示（GitHub Pages）用的示範資料
 * 作用位置：demo-backend.interceptor.ts 在瀏覽器內回應 API 時使用
 * 用途：沒有 Spring Boot 後端時，客戶點餐、POS、管理後台三種畫面仍有資料可看；
 *       欄位格式沿用 tests/fixtures 的 E2E 假資料（已由 25 項 E2E 驗證可正確顯示）
 */

/** 地區（稅率設定）：台灣，含稅 5% */
export const DEMO_REGION = {
  id: 1, country: '台灣', countryCode: 'TW', currencyCode: 'TWD',
  taxRate: 0.05, taxType: 'INCLUSIVE', usageCap: 10,
};

/** 示範分店 */
export const DEMO_BRANCH = {
  id: 1, regionsId: DEMO_REGION.id, country: DEMO_REGION.country,
  branch: '示範旗艦店', address: '示範用地址', phone: '0900-000-000',
};

/** 三種示範身分：老闆（管理後台）、分店長、店員（POS） */
export const DEMO_STAFF = [
  { id: 1, name: '示範老闆', account: 'demo-admin', role: 'ADMIN', globalAreaId: DEMO_BRANCH.id, status: true, hireAt: '2026-01-01' },
  { id: 2, name: '示範分店長', account: 'demo-manager', role: 'REGION_MANAGER', globalAreaId: DEMO_BRANCH.id, status: true, hireAt: '2026-01-01' },
  { id: 3, name: '示範店員', account: 'demo-staff', role: 'STAFF', globalAreaId: DEMO_BRANCH.id, status: true, hireAt: '2026-01-01' },
];

/** 示範會員（客戶點餐入口使用） */
export const DEMO_MEMBER = { id: 101, name: '示範會員', phone: '0900000000', orderCount: 2, discount: false };

/** 商品：名稱沿用前台已有圖片樣式的品項，分類對應菜單分類 */
export const DEMO_PRODUCTS = [
  { id: 1, name: '冠軍紅燒牛肉麵', image: '冠軍紅燒牛肉麵.jpg', category: '麵食', style: '台式', basePrice: 220, costPrice: 95, description: '慢燉牛腱與濃郁湯頭。' },
  { id: 2, name: '招牌滷肉飯', image: '招牌滷肉飯.jpg', category: '飯食', style: '台式', basePrice: 60, costPrice: 22, description: '肥瘦適中的手切滷肉。' },
  { id: 3, name: '古早味排骨飯', image: '古早味排骨.jpg', category: '飯食', style: '台式', basePrice: 110, costPrice: 48, description: '酥炸排骨配三樣小菜。' },
  { id: 4, name: '三杯雞', image: '三杯雞.jpg', category: '飯食', style: '台式', basePrice: 160, costPrice: 70, description: '麻油、醬油、米酒三杯同燒。' },
  { id: 5, name: '蚵仔煎', image: '蚵仔煎.jpg', category: '小吃', style: '台式', basePrice: 85, costPrice: 35, description: '新鮮蚵仔加上特調甜辣醬。' },
  { id: 6, name: '蚵仔麵線', image: '蚵仔麵線.jpg', category: '小吃', style: '台式', basePrice: 70, costPrice: 28, description: '柴魚高湯熬煮的紅麵線。' },
  { id: 7, name: '阿三陽春麵', image: '阿三陽春麵.jpg', category: '麵食', style: '台式', basePrice: 55, costPrice: 18, description: '簡單清爽的古早味麵。' },
  { id: 8, name: '黑糖珍珠奶茶', image: '黑糖珍珠奶茶.jpg', category: '飲品', style: '台式', basePrice: 65, costPrice: 20, description: '手炒黑糖與 Q 彈珍珠。' },
  { id: 9, name: '仙草奶茶', image: '仙草奶茶.jpg', category: '飲品', style: '台式', basePrice: 55, costPrice: 18, description: '古早味仙草搭配鮮奶茶。' },
];

/** 今天的日期字串（yyyyMMdd），訂單編號以今天為準，示範資料不會過期 */
export function todayId(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
}

/** 依偏移月數回傳 yyyy-MM，給月報表使用 */
export function monthKey(offset: number): string {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}
