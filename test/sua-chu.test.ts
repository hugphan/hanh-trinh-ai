import { describe, expect, it } from 'vitest';
import { docKhoi, suaCacKhoi, thayChu } from '../scripts/sua-chu.mjs';

describe('Sửa chữ trên bản xem thử', () => {
  it('lưu dấu câu theo đúng chữ được gõ và giữ cấu trúc Markdown', () => {
    const source = '---\nnhap: true\n---\n\n- **Đậm**, đoạn sau.\n- Bên cạnh.\n';
    const [first] = docKhoi(source, true).values();
    const saved = thayChu(source, first, ['Có {AI}', ', thêm <video> và [ghi chú].']);
    const [next, adjacent] = docKhoi(saved, true).values();

    expect(next.parts.map(({ chu, kieu }) => [chu, kieu])).toEqual([
      ['Có {AI}', 'dam'], [', thêm <video> và [ghi chú].', ''],
    ]);
    expect(adjacent.parts[0].chu).toBe('Bên cạnh.');
    expect(saved).toContain('nhap: true');
  });

  it('không biến đoạn văn thành import MDX', () => {
    const source = '---\nnhap: true\n---\n\nNội dung cũ.\n';
    const [first] = docKhoi(source, true).values();
    const saved = thayChu(source, first, ['import là từ khóa của JavaScript.']);
    const [next] = docKhoi(saved, true).values();

    expect(next.parts[0].chu).toBe('import là từ khóa của JavaScript.');
  });

  it('chỉ thay giá trị được chọn trong dữ liệu đầu bài', () => {
    const source = '---\nten: Bài thử\nmo_ta: |\n  Dòng cũ.\nnhap: true\n---\n\nThân bài.\n';
    const block = docKhoi(source, true).get('mo-ta');
    const saved = thayChu(source, block, ['Giới thiệu: "Tiếng Việt"']);

    expect(docKhoi(saved, true).get('mo-ta')?.parts[0].chu).toBe('Giới thiệu: "Tiếng Việt"');
    expect(saved).toContain('\nnhap: true\n---\n\nThân bài.\n');
  });

  it('sửa đoạn Astro có liên kết mà giữ đích và thẻ gốc', () => {
    const source = '<p data-sua-chu={sua(\'mo-dau\')}>Nay <LienKetBai slug="money-lab">Money Lab</LienKetBai>.</p>';
    const block = docKhoi(source, false).get('mo-dau');
    const saved = thayChu(source, block, ['Bây giờ mình dùng ', 'Money Lab', ' cho {việc học}.']);

    expect(saved).toContain('<LienKetBai slug="money-lab">Money Lab</LienKetBai>');
    expect(docKhoi(saved, false).get('mo-dau')?.parts.map(({ chu }) => chu).join('')).toBe('Bây giờ mình dùng Money Lab cho {việc học}.');
  });

  it('lưu xuống dòng trong phần in đậm và cho phép xóa dấu xuống dòng khi mở lại', () => {
    const source = '---\nnhap: true\n---\n\n**Một**, hai.\n';
    const [block] = docKhoi(source, true).values();
    const saved = thayChu(source, block, ['Dòng một\nDòng hai', ', ba.\nDòng cuối.']);
    const [reopened] = docKhoi(saved, true).values();
    expect(saved).toContain('**Dòng một<br />Dòng hai**, ba.<br />Dòng cuối.');
    expect(reopened.parts.map(({ chu }) => chu)).toEqual(['Dòng một\nDòng hai', ', ba.\nDòng cuối.']);
    expect(thayChu(saved, reopened, ['Một hai', ', ba.'])).not.toContain('<br');
  });

  it('chèn rồi xóa một đoạn MDX mà giữ nguyên đoạn kế bên và component', () => {
    const source = '---\nnhap: true\n---\n\n## Bài toán\n\nĐoạn cũ.\n\n<HongODau />\n';
    const blocks = docKhoi(source, true);
    const [, id] = blocks.keys();
    const saved = suaCacKhoi(source, blocks, [{ id, sau: ['Đoạn mới\n{dòng hai}'] }]);
    const reopened = docKhoi(saved, true);
    const [, , [addedId, added]] = reopened;
    expect(added.parts[0].chu).toBe('Đoạn mới\n{dòng hai}');
    expect(suaCacKhoi(saved, reopened, [{ id: addedId, xoa: true }])).toMatch(/Đoạn cũ\.\n+<HongODau \/>/);
  });

  it('thêm mục trong danh sách và giữ số bắt đầu khi xóa mục đầu', () => {
    const source = '---\nnhap: true\n---\n\n3. Một\n4. Hai\n\nĐoạn sau.\n';
    const blocks = docKhoi(source, true);
    const [first] = blocks.keys();
    const saved = suaCacKhoi(source, blocks, [{ id: first, sau: ['Mục thêm'] }]);
    expect(saved).toContain('3. Một\n4. Mục thêm\n4. Hai');
    const reopened = docKhoi(saved, true);
    const [id] = reopened.keys();
    expect(suaCacKhoi(saved, reopened, [{ id, xoa: true }])).toContain('\n3. Mục thêm\n4. Hai\n\nĐoạn sau.');
  });

  it('có thể thêm lại đoạn Trang chủ sau khi xóa đoạn duy nhất', () => {
    const source = `<div class="mo-dau__chu">\n  <h1 data-sua-chu={sua('tieu-de')}>Tên</h1>\n  <p class="mo-dau__phu" data-sua-chu={sua('mo-dau')}>Cũ</p>\n</div>`;
    const deleted = suaCacKhoi(source, docKhoi(source, false), [{ id: 'mo-dau', xoa: true }]);
    const saved = suaCacKhoi(deleted, docKhoi(deleted, false), [{ id: 'tieu-de', sau: ['Mới\nDòng hai'] }]);
    const reopened = docKhoi(saved, false);
    const [, [id, added]] = reopened;
    expect(added.parts[0].chu).toBe('Mới\nDòng hai');
    expect(saved).toContain('  <p class="mo-dau__phu"');
    expect(suaCacKhoi(saved, reopened, [{ id, xoa: true }])).toBe(deleted);
  });

  it('lưu một lượt sửa, thêm và xóa ở các khối liền nhau cùng với phần đầu bài', () => {
    const source = '---\nten: Bài cũ\nnhap: true\n---\n\n## Mở đầu\n\n3. Một\n4. Hai\n5. Ba\n\nĐoạn cũ.\n\n<HongODau />\n';
    const blocks = docKhoi(source, true);
    const [, heading, first, second, third, paragraph] = blocks.keys();
    const saved = suaCacKhoi(source, blocks, [
      { id: third, values: ['Ba đã sửa'], sau: ['Mục thêm A', 'Mục thêm B'] },
      { id: 'ten', values: ['Bài mới'] },
      { id: first, xoa: true },
      { id: second, xoa: true },
      { id: heading, values: ['Mở đầu mới'] },
      { id: paragraph, truoc: ['Đoạn thêm trước'], sau: ['Đoạn thêm sau'], xoa: true },
    ]);
    expect(saved).toContain('ten: "Bài mới"\nnhap: true');
    expect(saved).toContain('## Mở đầu mới\n\n3. Ba đã sửa\n6. Mục thêm A\n6. Mục thêm B');
    expect(saved).toContain('Đoạn thêm trước\n\nĐoạn thêm sau\n\n<HongODau />');
    expect(saved).not.toMatch(/Đoạn cũ|[34]\. (Một|Hai)/);
  });

  it('từ chối cả lượt nếu có một thao tác không hợp lệ', () => {
    const source = '---\nten: Bài cũ\n---\n\nĐoạn cũ.\n';
    const blocks = docKhoi(source, true);
    const [, paragraph] = blocks.keys();
    expect(() => suaCacKhoi(source, blocks, [
      { id: paragraph, values: ['Đoạn mới'] }, { id: 'ten', xoa: true },
    ])).toThrow('không hỗ trợ');
  });
});
