/* Đồng bộ nhiều máy. null là tắt: trang không hiện phần đăng nhập và không gửi yêu cầu nào.
 * Muốn bật thì điền địa chỉ dự án và khóa công khai (publishable key), xem docs/sync/cau-hinh.md. Không bao giờ đặt khóa bí mật vào đây.
 *   globalThis.TT.SYNC = { url: 'https://….supabase.co', key: 'sb_publishable_…', google: true }; */
globalThis.TT = globalThis.TT || {};
globalThis.TT.SYNC = null;
