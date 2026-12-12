import { describe, expect, it } from 'vitest';
import {
  coThatBai,
  demSuCo,
  locCongKhai,
  nhanTrangThai,
  sapXep,
  soThangHoc,
  suCoNoiBat,
  type DuAn,
  type SuCo,
} from '../src/lib/du-an';

const sc = (tieu_de: string, noi_bat = false): SuCo => ({
  tieu_de,
  hien_tuong: 'h',
  nguyen_nhan: 'n',
  cach_go: 'g',
  noi_bat,
});

function gia(id: string, data: Partial<DuAn['data']> = {}): DuAn {
  return {
    id,
    data: {
      ten: id,
      mo_ta: 'mô tả',
      trang_thai: 'xong',
      chu_de: ['tu-dong-hoa'],
      bat_dau: '2026-10',
      con_so: [],
      cong_cu: [],
      su_co: [],
      thu_tu: 1,
      nhap: false,
      ...data,
    },
  } as DuAn;
}

describe('locCongKhai', () => {
  const ds = [gia('a'), gia('b', { nhap: true })];
  it('bỏ bài nháp khi build production', () => {
    expect(locCongKhai(ds, true).map((d) => d.id)).toEqual(['a']);
  });
  it('giữ bài nháp khi chạy dev', () => {
    expect(locCongKhai(ds, false).map((d) => d.id)).toEqual(['a', 'b']);
  });
});

describe('sapXep', () => {
  it('thu_tu tăng dần, hoà thì bat_dau mới hơn đứng trước', () => {
    const ds = [
      gia('hai', { thu_tu: 2 }),
      gia('mot-cu', { thu_tu: 1, bat_dau: '2026-10' }),
      gia('mot-moi', { thu_tu: 1, bat_dau: '2026-11' }),
    ];
    expect(sapXep(ds).map((d) => d.id)).toEqual(['mot-moi', 'mot-cu', 'hai']);
  });
  it('không đổi mảng gốc', () => {
    const ds = [gia('b', { thu_tu: 2 }), gia('a', { thu_tu: 1 })];
    sapXep(ds);
    expect(ds.map((d) => d.id)).toEqual(['b', 'a']);
  });
});

describe('sự cố', () => {
  const coHai = gia('x', { su_co: [sc('1'), sc('2')] });
  const khong = gia('y');
  it('demSuCo cộng tổng', () => {
    expect(demSuCo([coHai, khong])).toBe(2);
  });
  it('coThatBai', () => {
    expect(coThatBai(coHai)).toBe(true);
    expect(coThatBai(khong)).toBe(false);
  });
  it('suCoNoiBat cắt còn 3, theo thứ tự sapXep', () => {
    const ds = [
      gia('sau', { thu_tu: 2, su_co: [sc('s1', true), sc('s2', true)] }),
      gia('truoc', { thu_tu: 1, su_co: [sc('t1', true), sc('t2', true), sc('t3')] }),
    ];
    expect(suCoNoiBat(ds).map((x) => x.suCo.tieu_de)).toEqual(['t1', 't2', 's1']);
  });
  it('suCoNoiBat rỗng khi không có sự cố nổi bật', () => {
    expect(suCoNoiBat([coHai, khong])).toEqual([]);
  });
});

describe('soThangHoc', () => {
  it('tính cả tháng đầu và tháng hiện tại', () => {
    expect(soThangHoc([gia('a', { bat_dau: '2026-10' }), gia('b', { bat_dau: '2026-11' })], new Date('2026-12-08'))).toBe(3);
  });
  it('bắt đầu tháng này thì là 1', () => {
    expect(soThangHoc([gia('a', { bat_dau: '2026-12' })], new Date('2026-12-08'))).toBe(1);
  });
  it('danh sách rỗng thì là 1', () => {
    expect(soThangHoc([], new Date('2026-12-08'))).toBe(1);
  });
});

describe('nhanTrangThai', () => {
  it('đủ 5 nhãn tiếng Việt', () => {
    expect(nhanTrangThai('dang-lam')).toBe('Đang làm');
    expect(nhanTrangThai('xong')).toBe('Xong');
    expect(nhanTrangThai('dang-dung')).toBe('Đang dùng');
    expect(nhanTrangThai('tam-dung')).toBe('Tạm dừng');
    expect(nhanTrangThai('bo-do')).toBe('Bỏ dở');
  });
});
