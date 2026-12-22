/**
 * 瀏覽器內的示範後端（只在 GitHub Pages 的 pages 建置啟用）
 * 作用位置：app.config.ts 依 environment.useDemoBackend 決定是否掛上
 * 用途：攔截送往 /lazybaobao/... 的 API，改由瀏覽器內的示範資料回應；
 *       路由與回應格式沿用 tests/fixtures/api-mocks.ts（E2E 已驗證），再補上多筆商品、訂單與報表
 */
import { HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { of } from 'rxjs';
import { delay } from 'rxjs/operators';
import {
  DEMO_BRANCH, DEMO_MEMBER, DEMO_PRODUCTS, DEMO_REGION, DEMO_STAFF, monthKey, todayId,
} from './demo-data';

/** 訂單與購物車存在訪客自己的瀏覽器，重新整理後仍在 */
const STORE_KEY = 'lazybaobao_demo_v1';

interface DemoOrder {
  id: string;
  orderDateId: string;
  globalAreaId: number;
  totalAmount: number;
  ordersStatus: string;
  kitchenStatus: string | null;
  paymentMethod: string;
  payStatus: string;
  completedAt: string | null;
  phone: string;
  memberId: number;
  getOrdersDetailVoList: { productId: number; name: string; productName: string; quantity: number; price: number; gift: boolean }[];
}

interface DemoState {
  day: string;                       // 資料所屬日期；換日時重建今日訂單
  orders: DemoOrder[];
  cart: Record<number, number>;      // productId → 數量
}

/** 組一張訂單：items 以 [商品 id, 數量] 表示 */
function makeOrder(seq: number, items: [number, number][], ordersStatus: string, kitchenStatus: string | null, paymentMethod: string): DemoOrder {
  const details = items.map(([productId, quantity]) => {
    const p = DEMO_PRODUCTS.find((x) => x.id === productId)!;
    return { productId, name: p.name, productName: p.name, quantity, price: p.basePrice, gift: false };
  });
  return {
    id: String(seq), orderDateId: todayId(), globalAreaId: DEMO_BRANCH.id,
    totalAmount: details.reduce((sum, d) => sum + d.price * d.quantity, 0),
    ordersStatus, kitchenStatus, paymentMethod,
    payStatus: paymentMethod === 'CASH' && ordersStatus === 'PENDING_CASH' ? 'UNPAID' : 'PAID',
    completedAt: null, phone: DEMO_MEMBER.phone, memberId: DEMO_MEMBER.id,
    getOrdersDetailVoList: details,
  };
}

/** 今日初始訂單：涵蓋待收現金、等待、製作中、完成取餐四種看板狀態 */
function seedOrders(): DemoOrder[] {
  return [
    makeOrder(1, [[1, 1], [8, 1]], 'COOKING', 'COOKING', 'CREDIT_CARD'),
    makeOrder(2, [[2, 2], [6, 1]], 'WAITING', 'WAITING', 'MOBILE_PAY'),
    makeOrder(3, [[3, 1], [9, 1]], 'READY', 'READY', 'CREDIT_CARD'),
    makeOrder(4, [[5, 1], [7, 1]], 'PENDING_CASH', 'PENDING_CASH', 'CASH'),
    makeOrder(5, [[4, 1], [8, 2]], 'COMPLETED', 'PICKED_UP', 'CREDIT_CARD'),
  ];
}

function load(): DemoState {
  try {
    const s = JSON.parse(localStorage.getItem(STORE_KEY) ?? 'null') as DemoState | null;
    if (s && s.day === todayId()) return s;
  } catch { /* 資料損毀就重建 */ }
  const fresh: DemoState = { day: todayId(), orders: seedOrders(), cart: {} };
  save(fresh);
  return fresh;
}

function save(s: DemoState): void {
  localStorage.setItem(STORE_KEY, JSON.stringify(s));
}

/** 購物車內容轉成後端 CartViewRes 格式（含稅 5%，稅額從總價中拆出） */
function cartView(s: DemoState) {
  const items = Object.entries(s.cart)
    .filter(([, q]) => q > 0)
    .map(([id, quantity], i) => {
      const p = DEMO_PRODUCTS.find((x) => x.id === Number(id))!;
      return { detailId: i + 1, productId: p.id, productName: p.name, quantity, price: p.basePrice, gift: false, lineTotal: p.basePrice * quantity };
    });
  const subtotal = items.reduce((sum, i) => sum + i.lineTotal, 0);
  const taxAmount = Math.round(subtotal - subtotal / (1 + DEMO_REGION.taxRate));
  return {
    code: 200, message: 'success', cartId: 9001, globalAreaId: DEMO_BRANCH.id, operationType: 'CUSTOMER',
    items, cartDetails: items, subtotal, availablePromotions: [], warningMessages: [],
    taxInfo: { taxRate: DEMO_REGION.taxRate, taxType: 'INCLUSIVE', taxAmount }, totalAmount: subtotal,
  };
}

/** 月報表：近 6 個月，每月營業額隨月份小幅變化，成本約 42% */
function monthlyRow(offset: number) {
  const totalAmount = 480000 + (offset + 6) * 23000;
  return { reportDate: monthKey(offset), branchName: DEMO_BRANCH.branch, regionsName: DEMO_REGION.country, totalAmount, totalCost: Math.round(totalAmount * 0.42) };
}

/** 商品圖片：public/assets 內的既有照片，依 <base href> 組成完整網址（後台的 toImg 只接受 / 或 http 開頭） */
const productImage = (file: string) => new URL(`assets/${file}`, document.baseURI).href;

const menuItems = () => DEMO_PRODUCTS.map((p) => ({
  productId: p.id, name: p.name, basePrice: p.basePrice, stockQuantity: 30,
  category: p.category, style: p.style, description: p.description, foodImgBase64: productImage(p.image),
}));
const inventory = () => DEMO_PRODUCTS.map((p) => ({
  productId: p.id, productName: p.name, category: p.category, style: p.style,
  globalAreaId: DEMO_BRANCH.id, branchName: DEMO_BRANCH.branch,
  basePrice: p.basePrice, costPrice: p.costPrice, stockQuantity: 30, maxOrderQuantity: 10, active: true,
}));
const productList = () => DEMO_PRODUCTS.map((p) => ({
  id: p.id, name: p.name, category: p.category, style: p.style, description: p.description, active: true, foodImgBase64: productImage(p.image),
}));
const sales = () => DEMO_PRODUCTS.slice(0, 5).map((p, i) => ({ productName: p.name, totalQuantity: 320 - i * 45 }));

/** 依路徑回應；未列出的 API 一律回空清單，畫面顯示「無資料」而不是錯誤 */
export const demoBackendInterceptor: HttpInterceptorFn = (req, next) => {
  const path = new URL(req.url, window.location.origin).pathname;
  const at = path.indexOf('/lazybaobao/');
  if (at < 0) return next(req);
  const api = path.slice(at + '/lazybaobao/'.length);    // 例如 orders/create_orders
  const body: any = req.body ?? {};
  const s = load();
  const ok = (extra: object = {}) => of(new HttpResponse({ status: 200, body: { code: 200, message: 'success', ...extra } })).pipe(delay(150));

  // ── 地區、分店 ──
  if (api === 'regions/get_all') return ok({ regionsList: [DEMO_REGION] });
  if (api === 'global-area/get_all_branch') return ok({ globalAreaList: [DEMO_BRANCH] });

  // ── 登入：示範身分由頁首按鈕帶入帳號，任何密碼都可登入 ──
  if (api === 'members/login') return ok({ message: '登入成功', members: DEMO_MEMBER });
  if (api === 'members/register_member' || api === 'members/register_guest') return ok({ message: '註冊成功', members: DEMO_MEMBER });
  if (api.startsWith('members/get_members_count')) return ok({ data: { memberId: DEMO_MEMBER.id, phone: DEMO_MEMBER.phone, orderCount: DEMO_MEMBER.orderCount, regionsId: DEMO_REGION.id } });
  if (api === 'staff/auth/login') {
    const staff = DEMO_STAFF.find((x) => x.account === body.account) ?? DEMO_STAFF[2];
    return ok({ message: '登入成功', staffList: [staff], mustChangePassword: false });
  }
  if (api === 'staff/admin/staff') return ok({ staffList: DEMO_STAFF });

  // ── 商品、菜單、庫存 ──
  if (api.startsWith('inventory/menu/')) return ok({ data: menuItems() });
  if (api.startsWith('inventory/branch/') || api.startsWith('inventory/product/')) return ok({ data: inventory() });
  if (api === 'product/list') return ok({ productList: productList() });
  if (api === 'product/categories') return of(new HttpResponse({ status: 200, body: [...new Set(DEMO_PRODUCTS.map((p) => p.category))].map((name, i) => ({ id: i + 1, name })) }));
  if (api === 'product/styles') return of(new HttpResponse({ status: 200, body: [{ id: 1, name: '台式' }] }));
  if (api === 'product/admin/top5monthlysales' || api === 'product/rm/monthlysales') return ok({ salesList: sales() });

  // ── 購物車：數量存在瀏覽器，前台與 POS 共用 ──
  if (api === 'cart/sync') { s.cart[body.productId] = body.quantity; save(s); return ok(cartView(s)); }
  if (api === 'cart/item') { delete s.cart[body.productId]; save(s); return ok(cartView(s)); }
  if (api === 'cart/clear') { s.cart = {}; save(s); return ok(cartView(s)); }
  if (api.startsWith('cart/')) return ok(cartView(s));

  // ── 訂單：建立後出現在 POS 看板，狀態可由 POS 推進 ──
  if (api === 'orders/create_orders') {
    const seq = Math.max(0, ...s.orders.map((o) => Number(o.id))) + 1;
    const items: [number, number][] = (body.orderCartDetailsList ?? []).map((d: any) => [d.productId, d.quantity]);
    const cash = body.paymentMethod === 'CASH';
    const order = makeOrder(seq, items.length ? items : [[2, 1]], cash ? 'PENDING_CASH' : 'WAITING', cash ? 'PENDING_CASH' : 'WAITING', cash ? 'CASH' : 'CREDIT_CARD');
    s.orders.push(order); s.cart = {}; save(s);
    return ok({ id: order.id, orderDateId: order.orderDateId, totalAmount: order.totalAmount, status: order.ordersStatus });
  }
  if (api === 'orders/orders_status' || api === 'orders/kitchen_status' || api === 'orders/cash_confirm' || api === 'orders/pay') {
    const o = s.orders.find((x) => x.id === String(body.id));
    if (o) {
      const next = body.ordersStatus ?? body.kitchenStatus ?? (api === 'orders/kitchen_status' ? o.kitchenStatus : 'WAITING');
      o.ordersStatus = next === 'PICKED_UP' ? 'COMPLETED' : next;
      o.kitchenStatus = next;
      o.payStatus = 'PAID';
      save(s);
    }
    return ok();
  }
  if (api.startsWith('orders/')) return ok({ getOrderVoList: s.orders });

  // ── 報表 ──
  if (api === 'reports/find_monthly_reports') return ok({ currentData: [monthlyRow(0)], lastData: [monthlyRow(-1)] });
  if (api === 'reports/find_monthly_reports_by_date_range') return ok({ reportList: [-5, -4, -3, -2, -1, 0].map(monthlyRow) });
  if (api === 'reports/get_revenue_reports') {
    const r = monthlyRow(0);
    return ok({ revenueData: [{ branchName: r.branchName, regionsName: r.regionsName, totalAmount: r.totalAmount, totalCost: r.totalCost }] });
  }

  // ── 其餘（促銷、折扣、匯率、AI 文案、管理操作）：回應成功與空清單 ──
  return req.method === 'GET'
    ? ok({ data: [], list: [], promotionList: [], promotions: [], discountList: [], exchangeRateList: [], reportList: [] })
    : ok();
};
