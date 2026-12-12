import { describe, it, expect } from 'vitest';
import { bacNut, banKinh, hangXom, khoiTao, buoc, moPhong, type Canh } from '../src/lib/dac-san/do-thi';
import duLieu from '../src/data/dac-san/do-thi-nao.json';
import { docDanhSachCam } from '../src/lib/rieng-tu';

const CANH: Canh[] = [
  { a: 'x', b: 'y', n: 3 },
  { a: 'y', b: 'z', n: 1 },
];
const NUT = ['x', 'y', 'z', 'mo-coi'];

describe('bacNut / hangXom', () => {
  it('đếm số cạnh của từng nút, nút không cạnh là 0', () => {
    const b = bacNut(NUT, CANH);
    expect(b.get('y')).toBe(2);
    expect(b.get('x')).toBe(1);
    expect(b.get('mo-coi')).toBe(0);
  });
  it('hàng xóm tính cả hai chiều', () => {
    expect([...hangXom('y', CANH)].sort()).toEqual(['x', 'z']);
    expect([...hangXom('z', CANH)]).toEqual(['y']);
    expect(hangXom('mo-coi', CANH).size).toBe(0);
  });
  it('nút nhiều liên kết to hơn, có cỡ tối thiểu', () => {
    expect(banKinh(0)).toBeGreaterThan(3);
    expect(banKinh(12)).toBeGreaterThan(banKinh(3));
  });
});

describe('mô phỏng lực', () => {
  it('khởi tạo tất định: cùng seed ra cùng vị trí, nằm trong khung', () => {
    const a = khoiTao(NUT, 1000, 560, 7);
    const b = khoiTao(NUT, 1000, 560, 7);
    expect(a).toEqual(b);
    for (const v of a) {
      expect(v.x).toBeGreaterThan(0); expect(v.x).toBeLessThan(1000);
      expect(v.y).toBeGreaterThan(0); expect(v.y).toBeLessThan(560);
    }
  });
  it('nút bị ghim (co_dinh) không bị đẩy đi', () => {
    const vt = khoiTao(NUT, 1000, 560, 1);
    vt[0].co_dinh = true; vt[0].x = 100; vt[0].y = 100;
    for (let i = 0; i < 50; i++) buoc(vt, CANH, { rong: 1000, cao: 560, alpha: 1 });
    expect(vt[0].x).toBe(100);
    expect(vt[0].y).toBe(100);
  });
  it('đồ thị thật: cặp có liên kết nằm gần nhau hơn cặp không liên kết, không nút nào trùng nhau', () => {
    const ids = duLieu.nut.map((n) => n.id);
    const vt = moPhong(ids, duLieu.canh, 1000, 560, 300);
    const p = Object.fromEntries(vt.map((v) => [v.id, v]));
    const kc = (a: string, b: string) => Math.hypot(p[a].x - p[b].x, p[a].y - p[b].y);
    const noi = new Set(duLieu.canh.map((c) => [c.a, c.b].sort().join('|')));
    const tb = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / xs.length;
    const co: number[] = []; const khong: number[] = [];
    for (let i = 0; i < ids.length; i++)
      for (let j = i + 1; j < ids.length; j++) {
        const d = kc(ids[i], ids[j]);
        expect(d).toBeGreaterThan(10);
        (noi.has([ids[i], ids[j]].sort().join('|')) ? co : khong).push(d);
      }
    expect(tb(co)).toBeLessThan(tb(khong));
  });
  it('đồ thị thật của vault: mọi nút nằm trong khung sau mô phỏng', () => {
    const vt = moPhong(duLieu.nut.map((n) => n.id), duLieu.canh, 1000, 500, 300);
    for (const v of vt) {
      expect(Number.isFinite(v.x) && Number.isFinite(v.y)).toBe(true);
      expect(v.x).toBeGreaterThanOrEqual(20); expect(v.x).toBeLessThanOrEqual(980);
      expect(v.y).toBeGreaterThanOrEqual(20); expect(v.y).toBeLessThanOrEqual(480);
    }
  });
});

describe('dữ liệu minh họa', () => {
  it('mọi cạnh trỏ tới nút có thật, id không trùng', () => {
    const id = new Set(duLieu.nut.map((n) => n.id));
    expect(id.size).toBe(duLieu.nut.length);
    for (const c of duLieu.canh) { expect(id.has(c.a), c.a).toBe(true); expect(id.has(c.b), c.b).toBe(true); }
  });
  it('chỉ là khái niệm marketing chung: không tên khóa, không "Bài học NN"', () => {
    const chu = JSON.stringify(duLieu).toLowerCase();
    expect(chu).not.toMatch(/bài học \d|thấu hiểu/);
    // Tên khóa, giảng viên nằm trong rieng-tu.cam.txt (không đưa lên git); máy CI không có file thì bỏ qua phần này.
    for (const ten of docDanhSachCam('rieng-tu.cam.txt')) expect(chu.includes(ten.toLowerCase()), ten).toBe(false);
  });
});
