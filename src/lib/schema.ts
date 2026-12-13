import { z } from 'astro/zod';

export const TRANG_THAI = ['dang-lam', 'xong', 'dang-dung', 'tam-dung', 'bo-do'] as const;
export const CHU_DE = ['tu-dong-hoa', 'video', 'ai-tu-host', 'cong-cu-ca-nhan', 'giao-duc'] as const;

const mau = z.string().regex(/^#[0-9a-fA-F]{3}([0-9a-fA-F]{3})?$/, 'Màu phải là mã hex');

/** Màu riêng của dự án, lấy từ CSS thật của app (xem src/lib/giao-dien.ts) */
export const giaoDienSchema = z.object({
  nen: mau, nen_noi: mau, nen_chim: mau, net: mau, net_dam: mau,
  chu: mau, chu_phu: mau, nhan: mau, chu_tren_nhan: mau, loi: mau,
  font_tieu_de: z.string().optional(),
  font_than: z.string().optional(),
  font_mono: z.string().optional(),
  kieu_tieu_de: z.enum(['none', 'uppercase']).optional(),
  do_dam_tieu_de: z.string().optional(),
});

const thang = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Tháng phải có dạng YYYY-MM');

export const suCoSchema = z.object({
  tieu_de: z.string(),
  hien_tuong: z.string(),
  nguyen_nhan: z.string(),
  cach_go: z.string(),
  noi_bat: z.boolean().optional(),
});

/** Schema frontmatter của một bài dự án. Nhận `image` từ content.config để kiểm ảnh bìa. */
export function taoSchemaDuAn(image: () => z.ZodTypeAny) {
  return z.object({
    ten: z.string(),
    /** Số hiệu dự án trong workspace của Hùng (vd "07"), không có thì bỏ trống */
    so_hieu: z.string().optional(),
    tagline: z.string().optional(),
    mo_ta: z.string().max(140),
    trang_thai: z.enum(TRANG_THAI),
    chu_de: z.array(z.enum(CHU_DE)).min(1),
    bat_dau: thang,
    xong: thang.optional(),
    con_so: z.array(z.object({ gia_tri: z.string(), nhan: z.string() })).length(3),
    anh_bia: image().optional(),
    cong_cu: z.array(z.string()),
    su_co: z.array(suCoSchema).default([]),
    noi_bat_trang_chu: z.boolean().optional(),
    thu_tu: z.number(),
    nhap: z.boolean().default(false),
    giao_dien: giaoDienSchema.optional(),
    /** tên app hiện trên khung ảnh chụp, vd "Tủ Sách Hùng" */
    ten_app: z.string().optional(),
    /** nhãn góc khung ảnh bìa khi ảnh không phải ảnh chụp app (mặc định "ảnh chụp thật") */
    nhan_anh_bia: z.string().optional(),
    /** link tới bản thật nếu ai cũng mở được */
    lien_ket: z.object({ url: z.string().url(), nhan: z.string() }).optional(),
    /** bảng màu tối thay thế: có thì đầu bài hiện nút đổi sáng/tối, `giao_dien` là mặc định */
    giao_dien_toi: giaoDienSchema.optional(),
    /** món tương tác đặt ở khung xem đầu bài (tên component trong src/components/dac-san/) */
    dac_san: z
      .object({
        ten: z.enum(['CongCuTien', 'BangDieuKhien', 'TimSach', 'DuongDay', 'LuoiCuaSo', 'DoThiNao']),
        huong_dan: z.string(),
        ghi_chu: z.string().optional(),
      })
      .optional(),
    /** nhúng bản thật của app vào khung xem (chỉ app công khai) */
    nhung: z
      .object({ url: z.string().url(), nhan: z.string().default('Bản thật'), ghi_chu: z.string().optional() })
      .optional(),
  });
}
