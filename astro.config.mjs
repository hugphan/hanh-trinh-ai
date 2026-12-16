// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import suaChu from './scripts/sua-chu.mjs';

// Trang công khai tại tên miền riêng hugphan.cv (GitHub Pages của repo riêng hanh-trinh-ai, file public/CNAME), không cần `base`.
export default defineConfig({
  site: 'https://hugphan.cv',
  // trang danh sách cũ: trang chủ giờ là danh sách
  redirects: { '/du-an': '/#du-an' },
  integrations: [suaChu(), mdx()],
});
