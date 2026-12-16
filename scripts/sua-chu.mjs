import { createHash, randomUUID } from 'node:crypto';
import { lstatSync, readFileSync, realpathSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { satteri } from '@astrojs/markdown-satteri';
import { mdxToHast } from 'satteri';
import { isScalar, parseDocument } from 'yaml';

const ENDPOINT = '/__sua-chu';
const TAGS = ['p', 'li', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6'];
const INLINE = { strong: 'dam', em: 'nghieng', a: 'link', del: 'gach' };
const TRANG = new Map([
  ['/sua', 'src/components/chu/TrangChu.astro'],
  ['/sua/ve-hung', 'src/components/chu/VeHung.astro'],
  ...['money-lab', 'slide-toi-video', 'bo-nao-thu-hai', 'ho-so-xin-viec', 'ai-window-hub', 'bang-dieu-khien', 'thu-vien-sach']
    .map((slug) => [`/sua/du-an/${slug}`, `src/content/du-an/${slug}.mdx`]),
]);

const bam = (text) => createHash('sha256').update(text).digest('hex');
const entity = (ch) => `&#${ch.charCodeAt(0)};`;
const maMdx = (source, { start, end }) => {
  const le = source.length - source.trimStart().length;
  return `mdx-${start.offset - le}-${bam(source.slice(start.offset, end.offset)).slice(0, 12)}`;
};

function danhDauMdx({ source, fileURL }) {
  if (!fileURL || !/\/src\/content\/du-an\/[^/]+\.mdx$/.test(fileURL.pathname)) return;
  return {
    name: 'sua-chu-mdx',
    options: { position: true },
    element: {
      filter: TAGS,
      visit(node, ctx) {
        if (node.position && phanMdx(node.children).length) {
          ctx.setProperty(node, 'data-sua-chu', maMdx(source, node.position));
        }
      },
    },
  };
}

function phanMdx(nodes, kieu = '') {
  return gopPhan(nodes.flatMap((node) => {
    if (node.position && ((node.type === 'mdxJsxTextElement' && node.name === 'br') ||
      (node.type === 'element' && node.tagName === 'br'))) {
      return [{ dau: node.position.start.offset, cuoi: node.position.end.offset, chu: '\n', kieu }];
    }
    if (node.type === 'text' && node.position && node.value) {
      return [{ dau: node.position.start.offset, cuoi: node.position.end.offset, chu: node.value.replace(/\r?\n/g, ' '), kieu }];
    }
    if (node.type === 'element' && INLINE[node.tagName]) return phanMdx(node.children, INLINE[node.tagName]);
    return [];
  }));
}

function gopPhan(parts) {
  const result = [];
  for (const part of parts) {
    const prev = result.at(-1);
    if (prev && prev.cuoi !== undefined && prev.cuoi === part.dau && prev.kieu === part.kieu) {
      prev.cuoi = part.cuoi;
      prev.chu += part.chu;
    } else result.push({ ...part });
  }
  return result;
}

function khoiAstro(source) {
  const khoi = new Map();
  const than = /<div class="ve__than">/.exec(source);
  const dauThan = than ? than.index + than[0].length : -1;
  const cuoiThan = than ? source.indexOf('</div>', dauThan) : -1;
  const phanTu = /<([a-z][\w-]*)\b[^>]*\bdata-sua-chu=\{sua\('([\w-]+)'\)\}[^>]*>([\s\S]*?)<\/\1>/gd;
  for (const match of source.matchAll(phanTu)) {
    const [dau] = match.indices[3];
    const [batDau, ketThuc] = match.indices[0];
    const laDoan = match[1] === 'p';
    const trangChu = source.includes('class="mo-dau__chu"');
    const doanThan = laDoan && (match[0].startsWith('<p class="mo-dau__phu"') ||
      (batDau > dauThan && ketThuc < cuoiThan));
    const dauBai = match[2] === 'tieu-de' && (trangChu || than);
    const parts = [];
    let kieu = '';
    for (const token of match[3].matchAll(/<[^>]+>|\{' '\}|[^<{]+/g)) {
      const value = token[0];
      if (value.startsWith('<')) {
        if (/^<(?:a|LienKetBai)\b/.test(value)) kieu = 'link';
        else if (value.startsWith('</')) kieu = '';
        else if (/^<span\b/.test(value)) kieu = 'dam';
        if (/^<br\s*\/>/.test(value)) {
          parts.push(laDoan ? { dau: dau + token.index, cuoi: dau + token.index + value.length, chu: '\n', kieu }
            : { chu: '\n', coDinh: true });
        }
      } else if (value === "{' '}") {
        parts.push({ chu: ' ', coDinh: true });
      } else if (value.trim()) {
        parts.push({ dau: dau + token.index, cuoi: dau + token.index + value.length, chu: giaiMaHtml(value.replace(/\s+/g, ' ')), kieu });
      }
    }
    if (!parts.length) continue;
    const fields = gopPhan(parts);
    fields[0].chu = fields[0].chu.trimStart();
    fields.at(-1).chu = fields.at(-1).chu.trimEnd();
    const cauTruc = doanThan || dauBai ? {
      batDau, ketThuc: dauBai && than ? dauThan : ketThuc,
      truoc: doanThan, sau: true, xoa: doanThan,
      className: trangChu ? 'mo-dau__phu' : '', vaoThan: Boolean(dauBai && than),
    } : undefined;
    khoi.set(match[2], { loai: 'astro', parts: fields, xuongDong: laDoan, cauTruc });
  }
  return khoi;
}

function giaiMaHtml(value) {
  return value.replace(/&(?:#(\d+)|amp|lt|gt|quot);/g, (entity, number) => {
    if (number && Number(number) <= 0x10ffff) return String.fromCodePoint(Number(number));
    return { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"' }[entity] ?? entity;
  });
}

export function docKhoi(source, laMdx) {
  if (!laMdx) return khoiAstro(source);
  const front = /^---\r?\n([\s\S]*?)^---[ \t]*(?:\r?\n|$)/md.exec(source);
  if (!front) return new Map();
  const doc = parseDocument(front[1]);
  if (doc.errors.length) throw new Error('Thông tin đầu bài không đọc được. Anh thử tải lại trang.');
  const khoi = new Map();
  const vietYaml = (id, keys) => {
    const node = doc.getIn(keys, true);
    if (!isScalar(node) || typeof node.value !== 'string' || !node.range) return;
    const le = front.indices[1][0];
    khoi.set(id, { loai: 'yaml', xuongDong: !['ten', 'tieu_de'].includes(keys.at(-1)),
      parts: [{ dau: le + node.range[0], cuoi: le + node.range[1], chu: node.value }] });
  };
  vietYaml('ten', ['ten']);
  vietYaml('mo-ta', ['mo_ta']);
  for (const [i] of (doc.get('su_co', true)?.items ?? []).entries()) {
    for (const field of ['tieu_de', 'hien_tuong', 'nguyen_nhan', 'cach_go']) {
      vietYaml(`su-co-${i + 1}-${field}`, ['su_co', i, field]);
    }
  }

  const body = source.slice(front[0].length);
  const tree = mdxToHast(body, { trackPositions: true, features: { gfm: true, smartPunctuation: true } });
  const le = front[0].length;
  function visit(node, parent, grandparent) {
    if (node.type === 'element' && TAGS.includes(node.tagName) && node.position) {
      const parts = phanMdx(node.children).map(({ dau, cuoi, ...part }) => ({
        ...part, dau: dau + front[0].length, cuoi: cuoi + front[0].length,
      }));
      const batDau = le + node.position.start.offset;
      const ketThuc = le + node.position.end.offset;
      const danhSach = node.tagName === 'li' && grandparent?.type === 'root';
      const marker = danhSach && /^(?:[-+*]|\d{1,9}[.)])[ \t]+/.exec(source.slice(batDau, ketThuc))?.[0];
      const cauTruc = parent?.type === 'root' || marker ? {
        batDau, ketThuc, truoc: true, sau: true, xoa: true, marker,
        nhomMuc: marker && parent.tagName === 'ol' ? parent.position?.start.offset : undefined,
        soDau: marker && parent.tagName === 'ol' ? parent.properties.start ?? 1 : undefined,
      } : undefined;
      if (parts.length) khoi.set(maMdx(body, node.position), {
        loai: 'mdx', parts, xuongDong: ['p', 'li'].includes(node.tagName), cauTruc,
      });
    }
    node.children?.forEach((child) => visit(child, node, parent));
  }
  visit(tree);
  return khoi;
}

export function thayChu(source, khoi, values) {
  return ghepNguon(source, viTriDoiChu(source, khoi, values));
}

function viTriDoiChu(source, khoi, values) {
  const parts = khoi.parts.filter((part) => !part.coDinh);
  const cam = khoi.xuongDong ? /[\u0000-\u0009\u000b-\u001f\u007f]/u : /[\u0000-\u001f\u007f]/u;
  if (!Array.isArray(values) || values.length !== parts.length || values.some((value) => typeof value !== 'string' || cam.test(value)) ||
    !values.some((value) => value.trim()) || values.join('').length > 12000) {
    throw new Error('Nhập nội dung cho đoạn này trước khi lưu.');
  }
  return parts.map((part, i) => ({
    ...part,
    // Chrome có thể thêm một dòng rỗng cuối ô khi bấm Enter.
    value: i === parts.length - 1 && values[i] !== part.chu ? values[i].replace(/\n+$/, '') : values[i],
  })).flatMap((part) => {
    if (part.value === part.chu) return [];
    if (!part.value.trim() && part.kieu) throw new Error('Giữ ít nhất một chữ ở phần có định dạng hoặc liên kết.');
    let value = part.value;
    if (khoi.loai === 'yaml') {
      const newline = source.slice(part.dau, part.cuoi).match(/\r?\n$/)?.[0] ?? '';
      value = JSON.stringify(value.trim()) + newline;
    }
    if (khoi.loai === 'mdx') {
      if (part.kieu) value = value.trim();
      value = maHoaMdx(value, part.dau === parts[0].dau);
    }
    if (khoi.loai === 'astro') {
      const raw = source.slice(part.dau, part.cuoi);
      value = maHoaAstro(value);
      if (/^\s*\r?\n/.test(raw)) value = raw.match(/^\s*/)[0] + value.trimStart();
      if (/\r?\n\s*$/.test(raw)) value = value.trimEnd() + raw.match(/\s*$/)[0];
    }
    return [{ dau: part.dau, cuoi: part.cuoi, chu: value }];
  });
}

function maHoaAstro(value) {
  return value.replace(/[&<>{}]/g, entity).replaceAll('\n', '<br />');
}

function maHoaMdx(value, dauKhoi) {
  value = value.replace(/["'#&*<>[\\\]_`{|}~]/g, entity);
  if (dauKhoi) {
    value = value.replace(/^( *)(i(?=mport\b)|e(?=xport\b)|[-+=](?=\s|[-+=]|$))/, (_, space, ch) => space + entity(ch));
    value = value.replace(/^( *\d{1,9})([.)])(?=\s|$)/, (_, number, ch) => number + entity(ch));
    value = value.replace(/^ {4,}/, (space) => entity(' ') + space.slice(1));
  }
  return value.replaceAll('\n', '<br />');
}

function khoiMoi(chu, loai, range, indent, sau) {
  if (typeof chu !== 'string' || !chu.trim() || chu.length > 12000 || /[\u0000-\u0009\u000b-\u001f\u007f]/u.test(chu)) {
    throw new Error('Nhập nội dung cho khối mới trước khi lưu.');
  }
  if (loai === 'astro') {
    const classAttr = range.className ? ` class="${range.className}"` : '';
    const id = `doan-${randomUUID()}`;
    return indent + (range.vaoThan ? '  ' : '') + `<p${classAttr} data-sua-chu={sua('${id}')}>${maHoaAstro(chu.trim())}</p>`;
  }
  const marker = range.marker || '';
  const dauMuc = sau ? marker.replace(/^\d+/, (so) => String(Number(so) + 1)) : marker;
  return indent + dauMuc + maHoaMdx(chu.trim(), true);
}

function ghepNguon(source, viTri, dau = 0, cuoi = source.length) {
  const result = [];
  let cursor = dau;
  for (const patch of viTri.sort((a, b) => a.dau - b.dau)) {
    if (patch.dau < cursor || patch.cuoi > cuoi) throw new Error('Có hai thay đổi trùng vị trí. Anh kiểm tra lại các khối đã chọn.');
    result.push(source.slice(cursor, patch.dau), patch.chu);
    cursor = patch.cuoi;
  }
  return result.join('') + source.slice(cursor, cuoi);
}

export function suaCacKhoi(source, khoiTheoId, thayDoi) {
  if (!Array.isArray(thayDoi) || !thayDoi.length || thayDoi.length > khoiTheoId.size) {
    throw new Error('Danh sách thay đổi không hợp lệ.');
  }
  const theoId = new Map();
  for (const entry of thayDoi) {
    const khoi = khoiTheoId.get(entry?.id);
    if (!khoi || theoId.has(entry.id)) throw new Error('Có khối đã đổi. Anh tải lại trang rồi sửa tiếp nhé.');
    const { truoc = [], sau = [], xoa = false } = entry;
    if (!Array.isArray(truoc) || !Array.isArray(sau) || typeof xoa !== 'boolean' ||
      (truoc.length && !khoi.cauTruc?.truoc) || (sau.length && !khoi.cauTruc?.sau) || (xoa && !khoi.cauTruc?.xoa)) {
      throw new Error('Khối này không hỗ trợ thao tác vừa chọn.');
    }
    theoId.set(entry.id, { values: entry.values, truoc, sau, xoa });
  }

  // Khi xóa các mục đầu, giữ số bắt đầu của danh sách trên mục còn lại đầu tiên.
  const nhomDaDoi = new Set();
  for (const [id, edit] of theoId) {
    const group = khoiTheoId.get(id).cauTruc?.nhomMuc;
    if (group !== undefined && (edit.xoa || edit.truoc.length || edit.sau.length)) nhomDaDoi.add(group);
  }
  const soDauTheoId = new Map();
  for (const [id, khoi] of khoiTheoId) {
    const range = khoi.cauTruc;
    if (!range || !nhomDaDoi.has(range.nhomMuc)) continue;
    const edit = theoId.get(id);
    if (edit?.xoa && !edit.truoc.length && !edit.sau.length) continue;
    soDauTheoId.set(id, range.soDau);
    nhomDaDoi.delete(range.nhomMuc);
    if (!edit) theoId.set(id, { truoc: [], sau: [], xoa: false });
  }

  const eol = source.includes('\r\n') ? '\r\n' : '\n';
  const viTri = [];
  for (const [id, edit] of theoId) {
    const khoi = khoiTheoId.get(id);
    const range = khoi.cauTruc;
    const chu = edit.values !== undefined && !edit.xoa ? viTriDoiChu(source, khoi, edit.values) : [];
    const soDau = soDauTheoId.get(id);
    if (!edit.truoc.length && !edit.sau.length && !edit.xoa && soDau === undefined) {
      viTri.push(...chu);
      continue;
    }
    const { batDau, ketThuc, marker } = range;
    const dauDong = source.lastIndexOf('\n', batDau - 1) + 1;
    const dau = /^[ \t]*$/.test(source.slice(dauDong, batDau)) ? dauDong : batDau;
    const indent = source.slice(dau, batDau);
    const gap = marker || khoi.loai === 'astro' ? eol : eol + eol;
    const cacDong = edit.truoc.map((text) => khoiMoi(text, khoi.loai, range, indent, false));
    if (!edit.xoa) cacDong.push(ghepNguon(source, chu, dau, ketThuc));
    cacDong.push(...edit.sau.map((text) => khoiMoi(text, khoi.loai, range, indent, true)));
    let replacement = cacDong.join(gap);
    if (soDau !== undefined) replacement = replacement.replace(/^([ \t]*)\d+(?=[.)])/, (_, le) => le + soDau);
    const duoi = !replacement ? /^[ \t]*\r?\n/.exec(source.slice(ketThuc))?.[0].length ?? 0 : 0;
    viTri.push({ dau, cuoi: ketThuc + duoi, chu: replacement });
  }
  return ghepNguon(source, viTri);
}

function luuFile(file, source, next) {
  const mode = lstatSync(file).mode;
  const tam = resolve(dirname(file), `.sua-chu-${randomUUID()}.tmp`);
  try {
    writeFileSync(tam, next, { mode, flag: 'wx' });
    if (readFileSync(file, 'utf8') !== source) return false;
    renameSync(tam, file);
    return true;
  } finally {
    rmSync(tam, { force: true });
  }
}

function tra(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(data));
}

function middleware(root) {
  return async (req, res, next) => {
    const url = new URL(req.url ?? '/', 'http://localhost');
    if (url.pathname !== ENDPOINT) return next();
    const host = req.headers.host ?? '';
    const noiBo = /^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/.test(host) &&
      ['::1', '127.0.0.1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress);
    if (!noiBo || req.headers['x-sua-chu'] !== '1' ||
      (req.headers.origin && req.headers.origin !== `http://${host}`)) {
      return tra(res, 403, { loi: 'Mở bản xem thử bằng localhost để sửa chữ.' });
    }
    const path = url.searchParams.get('trang');
    const relative = TRANG.get(path?.replace(/\/$/, '') || '/');
    if (!relative) return tra(res, 404, { loi: 'Trang này chưa có chế độ sửa chữ.' });
    const id = url.searchParams.get('khoi');
    try {
      const file = resolve(root, relative);
      if (realpathSync(file) !== file) return tra(res, 403, { loi: 'Không thể sửa file này.' });
      const source = readFileSync(file, 'utf8');
      const mdx = relative.endsWith('.mdx');
      const khoiTheoId = docKhoi(source, mdx);
      const phien = bam(source);
      if (req.method === 'GET') {
        const hienThi = (khoi) => {
          const { truoc, sau, xoa, marker, className, vaoThan } = khoi.cauTruc ?? {};
          return {
            parts: khoi.parts.map(({ chu, kieu, coDinh }) => ({ chu, kieu, coDinh })), xuongDong: khoi.xuongDong,
            cauTruc: { truoc, sau, xoa, muc: Boolean(marker), className, vaoThan },
          };
        };
        if (id) {
          const khoi = khoiTheoId.get(id);
          if (!khoi) return tra(res, 409, { loi: 'Đoạn này đã đổi. Anh tải lại trang rồi sửa tiếp nhé.' });
          return tra(res, 200, { phien, ...hienThi(khoi) });
        }
        return tra(res, 200, { phien, khoi: Object.fromEntries([...khoiTheoId].map(([key, khoi]) => [key, hienThi(khoi)])) });
      }
      if (req.method !== 'POST' || req.headers.origin !== `http://${host}` ||
        req.headers['content-type'] !== 'application/json') return tra(res, 405, { loi: 'Yêu cầu lưu không hợp lệ.' });
      const chunks = [];
      let bytes = 0;
      for await (const chunk of req) {
        bytes += chunk.length;
        if (bytes > 1_000_000) return tra(res, 413, { loi: 'Lượt sửa này quá dài. Anh chia thành hai lượt lưu nhé.' });
        chunks.push(chunk);
      }
      const data = JSON.parse(Buffer.concat(chunks).toString('utf8'));
      if (data?.phien !== phien) return tra(res, 409, { loi: 'File đã đổi trong lúc anh sửa. Hãy chép lại chữ vừa sửa rồi tải lại trang.' });
      let nextSource;
      try {
        const changes = id ? [{ id, values: data.values, xoa: data.hanhDong === 'xoa',
          truoc: data.hanhDong === 'truoc' ? [data.chu] : [], sau: data.hanhDong === 'sau' ? [data.chu] : [] }] : data.thayDoi;
        nextSource = suaCacKhoi(source, khoiTheoId, changes);
        if (mdx) docKhoi(nextSource, true);
      } catch (error) {
        return tra(res, 422, { loi: error.message });
      }
      if (nextSource !== source && !luuFile(file, source, nextSource)) {
        return tra(res, 409, { loi: 'File vừa được sửa ở nơi khác. Hãy chép lại chữ vừa sửa rồi tải lại trang.' });
      }
      return tra(res, 200, { daLuu: true });
    } catch (error) {
      console.error('[Sửa chữ]', error);
      return tra(res, 500, { loi: 'Không lưu được trên máy. Chữ đang sửa vẫn ở đây để anh chép lại.' });
    }
  };
}

export default function suaChu() {
  return {
    name: 'sua-chu-tren-ban-xem-thu',
    hooks: {
      'astro:config:setup': ({ command, config, updateConfig }) => {
        if (command !== 'dev') return;
        const root = realpathSync(fileURLToPath(config.root));
        updateConfig({
          markdown: { processor: satteri({ hastPlugins: [danhDauMdx] }) },
          vite: { plugins: [{
            name: 'sua-chu-cuc-bo',
            configureServer(server) { server.middlewares.use(middleware(root)); },
          }] },
        });
      },
    },
  };
}
