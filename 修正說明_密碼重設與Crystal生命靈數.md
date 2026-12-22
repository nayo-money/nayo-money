# 修正說明：管理員密碼重設與 Crystal 生命靈數編輯

## 本次修改
1. `app/admin/crystal/number/[number]/page.tsx`
   - 原本只接受 `is_admin()` RPC 回傳 true。
   - 現在與 `/admin` 主頁一致：RPC 不存在或無法使用時，改查 `admins` 表的 `user_id`，避免合法管理員被錯誤導回登入頁。
2. `app/admin/page.tsx`
   - 登入畫面新增「忘記密碼／寄送重設信」。
   - 使用正式網站目前網域組成 `/reset-password` 導向。
3. `app/reset-password/page.tsx`
   - 新增 recovery session 驗證後設定新密碼的頁面。
   - 使用 `supabase.auth.updateUser({ password })` 更新密碼。

## Supabase 設定
Authentication → URL Configuration：
- Site URL：`https://nayomoney.com`
- Redirect URLs 至少加入：`https://nayomoney.com/reset-password`

寄送重設信時，程式會指定 `https://nayomoney.com/reset-password`。

## Crystal 編輯權限提醒
本次修正的是生命靈數 1～9 編輯頁的管理員授權判斷。若進入頁面後仍出現儲存錯誤，請依畫面顯示的 Supabase 錯誤訊息檢查 `site_settings` 的 RLS policy；本次沒有修改資料庫政策或執行任何 SQL。

## 驗證狀態
已檢查原始程式並完成程式碼修改；尚未連線使用者的 Supabase 專案，也未在其 Vercel 環境執行正式部署驗證。
