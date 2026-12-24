// Chuỗi việc gợi ý trên thanh của bản dùng thử.
// ds: [{ de: câu nêu việc, goi: gợi ý, xong: () => đã đạt chưa, khen: câu báo xong, vao: chạy lúc bắt đầu }], het: { loi, nut, them } khi làm hết; them() trả một việc mới, hoặc bam() chạy khi bấm nút.
export function chuoiViec(ds, het) {
  const khung = document.getElementById('viec'), p = khung.querySelector('p'), goi = document.getElementById('goi-y'), tiep = document.getElementById('tiep');
  const goc = ds.length; let i = -1, dat = false;
  const ghi = (dau, loi) => { p.replaceChildren(Object.assign(document.createElement('b'), { textContent: dau + ' ' }), loi); };
  function sang() {
    i++; dat = false; khung.classList.remove('xong'); tiep.hidden = true; goi.hidden = false;
    if (i >= ds.length) {
      goi.hidden = true; ghi('Xong rồi.', het.loi); tiep.hidden = false; tiep.textContent = het.nut;
      tiep.onclick = het.bam ?? (() => { ds.push(het.them()); i--; sang(); });
      return;
    }
    ds[i].vao?.(); ghi(i < goc ? `Việc ${i + 1}/${goc}.` : 'Có chuyện.', ds[i].de);
  }
  goi.onclick = () => ghi('Gợi ý.', ds[i].goi);
  sang();
  return {
    xem() { // gọi mỗi khi trạng thái đổi
      if (dat || !ds[i]?.xong()) return;
      dat = true; khung.classList.add('xong'); goi.hidden = true; ghi('Được rồi.', ds[i].khen);
      tiep.hidden = false; tiep.textContent = i + 1 < ds.length ? 'Việc tiếp theo' : 'Xong'; tiep.onclick = sang;
    },
  };
}
