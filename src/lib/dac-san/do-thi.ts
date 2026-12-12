/**
 * Mô phỏng lực kiểu graph view của Obsidian cho bài Bộ não thứ 2.
 * Hàm thuần: không đọc DOM, không đọc đồng hồ. Ngẫu nhiên có seed để bản dựng sẵn (HTML tĩnh) và bản chạy giống nhau.
 */
export interface Canh { a: string; b: string; n: number }
export interface ViTri { id: string; x: number; y: number; vx: number; vy: number; co_dinh?: boolean }
export interface TuyChon { rong: number; cao: number; alpha: number }

const LE = 20; // cách mép khung tối thiểu

export function bacNut(ids: string[], canh: Canh[]): Map<string, number> {
  const m = new Map(ids.map((id) => [id, 0]));
  for (const c of canh) {
    m.set(c.a, (m.get(c.a) ?? 0) + 1);
    m.set(c.b, (m.get(c.b) ?? 0) + 1);
  }
  return m;
}

export function hangXom(id: string, canh: Canh[]): Set<string> {
  const s = new Set<string>();
  for (const c of canh) {
    if (c.a === id) s.add(c.b);
    else if (c.b === id) s.add(c.a);
  }
  return s;
}

/** Bán kính chấm theo số liên kết, như Obsidian: nút "trung tâm" to hơn. */
export function banKinh(bac: number): number {
  return 4 + Math.sqrt(bac) * 2.4;
}

function ngauNhien(seed: number) {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

/** Rải nút quanh tâm theo hình xoắn ốc, lệch ngẫu nhiên nhẹ. */
export function khoiTao(ids: string[], rong: number, cao: number, seed = 1, banKinhRai = 0.32): ViTri[] {
  const r = ngauNhien(seed);
  const goc = Math.PI * (3 - Math.sqrt(5));
  const tam = Math.min(rong, cao) * banKinhRai;
  return ids.map((id, i) => {
    const d = tam * Math.sqrt((i + 0.5) / ids.length);
    return {
      id,
      x: rong / 2 + Math.cos(i * goc) * d * 1.5 + (r() - 0.5) * 8,
      y: cao / 2 + Math.sin(i * goc) * d + (r() - 0.5) * 8,
      vx: 0,
      vy: 0,
    };
  });
}

/** Một bước mô phỏng: đẩy nhau, cạnh kéo lại, hút về tâm. Sửa tại chỗ, trả về tổng động năng. */
export function buoc(vt: ViTri[], canh: Canh[], { rong, cao, alpha }: TuyChon): number {
  const chiSo = new Map(vt.map((v, i) => [v.id, i]));
  const n = vt.length;
  const fx = new Float64Array(n);
  const fy = new Float64Array(n);

  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++) {
      let dx = vt[j].x - vt[i].x;
      let dy = vt[j].y - vt[i].y;
      let d2 = dx * dx + dy * dy;
      if (d2 < 0.01) { dx = 0.1 * (i - j); dy = 0.1; d2 = dx * dx + dy * dy; }
      const d = Math.sqrt(d2);
      const f = 7000 / Math.max(d2, 400);
      fx[i] -= (dx / d) * f; fy[i] -= (dy / d) * f;
      fx[j] += (dx / d) * f; fy[j] += (dy / d) * f;
    }

  for (const c of canh) {
    const i = chiSo.get(c.a); const j = chiSo.get(c.b);
    if (i === undefined || j === undefined) continue;
    const dx = vt[j].x - vt[i].x; const dy = vt[j].y - vt[i].y;
    const d = Math.hypot(dx, dy) || 1;
    const f = (d - 160) * 0.012;
    fx[i] += (dx / d) * f; fy[i] += (dy / d) * f;
    fx[j] -= (dx / d) * f; fy[j] -= (dy / d) * f;
  }

  let dongNang = 0;
  for (let i = 0; i < n; i++) {
    const v = vt[i];
    if (v.co_dinh) { v.vx = 0; v.vy = 0; continue; }
    fx[i] += (rong / 2 - v.x) * 0.0012;
    fy[i] += (cao / 2 - v.y) * 0.016; // khung bẹt: hút dọc mạnh hơn hẳn hút ngang
    v.vx = (v.vx + fx[i] * alpha) * 0.82;
    v.vy = (v.vy + fy[i] * alpha) * 0.82;
    v.x = Math.min(rong - LE, Math.max(LE, v.x + v.vx));
    v.y = Math.min(cao - LE - 16, Math.max(LE, v.y + v.vy)); // chừa chỗ nhãn dưới chấm
    dongNang += v.vx * v.vx + v.vy * v.vy;
  }
  return dongNang;
}

/** Chạy cho tới khi gần đứng yên, dùng để dựng sẵn vị trí trong HTML tĩnh. */
export function moPhong(ids: string[], canh: Canh[], rong: number, cao: number, soBuoc = 300, seed = 1): ViTri[] {
  const vt = khoiTao(ids, rong, cao, seed);
  for (let k = 0; k < soBuoc; k++) buoc(vt, canh, { rong, cao, alpha: Math.max(0.05, 1 - k / soBuoc) });
  return vt;
}
