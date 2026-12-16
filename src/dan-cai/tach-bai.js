// Tách thân bài MDX thành chương và đoạn. Viết riêng ra để test được.
export const dam = (t) => t.replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;').replace(/&lt;br ?\/>/g, '<br>').replace(/\\([{}<>*_[\]])/g, '$1')
  .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<i>$2</i>').replace(/~~(.+?)~~/g, '<s>$1</s>').replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>').replace(/`([^`]+)`/g, '<code>$1</code>');

/** Trả về { chuong: [{ h, doan }], hong_sau, nap }; nap là bảng tên ảnh -> đường dẫn trong bài. */
export function tachBai(than) {
  const nap = Object.fromEntries([...than.matchAll(/^import (\w+) from '([^']+)';?$/gm)].map((m) => [m[1], m[2]]));
  let [dau, ...phan] = than.replace(/^import .*$/gm, '').split(/^## /m), hong_sau = -1;
  if (dau.trim()) phan.unshift('Mở đầu\n' + dau);
  const chuong = phan.map((c, i) => {
    const [h, ...r] = c.split('\n'); if (c.includes('<HongODau')) hong_sau = i;
    const doan = r.join('\n').split(/\n\s*\n/).map((x) => x.trim()).filter((x) => x && !/^<(MinhHoa|HongODau|MonDacSan)\b/.test(x)).map((x) => {
      if (x.startsWith('<AnhThat')) { const lay = (k) => x.match(new RegExp(`${k}="([^"]*)"`))?.[1] || ''; return { anh: lay('chu_thich') || lay('ten'), alt: lay('alt'), tep: nap[x.match(/src=\{(\w+)\}/)?.[1]] }; }
      if (/^\d+\. /.test(x)) return { ds: x.split(/\n(?=\d+\. )/).map((l) => dam(l.replace(/^\d+\.\s*/, '').replace(/\n\s*/g, ' '))) };
      if (/^[-*] /.test(x)) return { ds: x.split(/\n(?=[-*] )/).map((l) => dam(l.replace(/^[-*]\s*/, '').replace(/\n\s*/g, ' '))), cham: 1 };
      return { p: dam(x.replace(/^#+ /, '').replace(/\n/g, ' ')) };
    });
    return { h: dam(h.trim()), doan };
  });
  if (hong_sau < 0) hong_sau = chuong.length - 1;
  return { chuong, hong_sau, nap };
}
