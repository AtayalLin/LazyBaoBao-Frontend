/**
 * 線上展示的身分切換面板（只在 DEMO_MODE 為 true 時由 app.component 顯示）
 * 作用位置：畫面右下角的浮動小面板
 * 用途：訪客不用帳密，按一下就以客戶、POS 店員或老闆身分進入對應畫面；
 *       登入走的是正式的 AuthService 流程，只是回應來自瀏覽器內的示範後端
 */
import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../shared/auth.service';
import { DEMO_MEMBER } from './demo-data';

@Component({
  selector: 'app-demo-banner',
  standalone: true,
  template: `
    <aside class="demo-panel" [class.collapsed]="collapsed()" aria-label="線上展示身分切換">
      <button type="button" class="toggle" (click)="collapsed.set(!collapsed())">
        {{ collapsed() ? '示範身分' : '收合' }}
      </button>
      @if (!collapsed()) {
        <p>線上展示版：資料為示範用，只存在你的瀏覽器</p>
        <button type="button" (click)="enterAsCustomer()">客戶點餐</button>
        <button type="button" (click)="enterAsStaff('demo-staff', '/pos-terminal')">POS 店員</button>
        <button type="button" (click)="enterAsStaff('demo-admin', '/manager-dashboard')">老闆後台</button>
      }
    </aside>
  `,
  styles: [`
    /* 固定在右下角，不影響各頁原本的版面 */
    .demo-panel { position: fixed; right: 16px; bottom: 16px; z-index: 9999; display: flex; flex-direction: column; gap: 6px;
      width: 200px; padding: 10px; font-size: 13px; color: #1f2937; background: #fef3c7; border: 1px solid #f59e0b;
      border-radius: 10px; box-shadow: 0 4px 16px rgba(0,0,0,.15); }
    .demo-panel.collapsed { width: auto; padding: 4px; }
    .demo-panel p { margin: 0; line-height: 1.4; }
    .demo-panel button { padding: 6px 8px; font-size: 13px; color: #92400e; cursor: pointer; background: #fff;
      border: 1px solid #f59e0b; border-radius: 6px; }
    .demo-panel .toggle { align-self: flex-end; padding: 2px 8px; font-size: 12px; }
  `],
})
export class DemoBannerComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  readonly collapsed = signal(false);

  /** 以示範會員登入後進入客戶點餐頁 */
  enterAsCustomer(): void {
    this.auth.loginMember(DEMO_MEMBER.phone, 'demo').subscribe(() => this.router.navigate(['/customer-home']));
  }

  /** 以指定的示範員工帳號登入後進入對應後台 */
  enterAsStaff(account: string, path: string): void {
    this.auth.loginStaffApi(account, 'demo').subscribe(() => this.router.navigate([path]));
  }
}
