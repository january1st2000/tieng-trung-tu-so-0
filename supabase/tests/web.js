// Mã đồng bộ thật của trang chạy trong Node với máy chủ thử (Postgres, PostgREST, Auth). Ba máy một tài khoản, mất mạng, mất phản hồi, đóng trang giữa lúc ghi.
// AUTH_DIR=… REST_DIR=… node supabase/tests/web.js [kịch bản đầu] [số kịch bản]
const { randomUUID } = require('node:crypto'), sim = require('../../tests/lib/sync-sim');
(async () => {
  const from = +process.argv[2] || 1, n = +process.argv[3] || 20, sv = await require('./may-chu')({ jwtExp: 86400 }), steps = 50; let bad = 0, both = 0;
  // Chỉ thêm lỗi mạng ở giữa. Phần còn lại là fetch thật.
  const fetcher = net => async (url, o) => { const fn = new URL(url).pathname.split('/').pop(), f = net.fault?.(fn); if (f === 'khong-toi') throw Error('mất mạng'); if (typeof f === 'number') return { status: f, text: async () => '{}' }; const r = await fetch(url, o), t = await r.text(); if (f === 'mat-phan-hoi') throw Error('mất phản hồi'); return { status: r.status, text: async () => t }; };
  try {
    for (let seed = from; seed < from + n; seed++) {
      const uid = randomUUID(), now = Math.floor(Date.now() / 1000); await sv.pg.must(`insert into auth.users(id, email, aud, role) values ('${uid}', '${uid}@example.invalid', 'authenticated', 'authenticated');`, 'thu');
      const access = sv.sign({ sub: uid, role: 'authenticated', aud: 'authenticated', iat: now, exp: now + 86400 });
      try { both += (await sim(seed, { server: { url: sv.url, key: sv.key, fetcher }, uid, access, steps })).both; } catch (e) { bad++; console.log('✖', seed, String(e.message || e).slice(0, 700)); }
    }
  } finally { sv.stop(); }
  console.log(`${n - bad}/${n} kịch bản đạt với máy chủ thử, giữ cả hai bản ${both} lần`); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
