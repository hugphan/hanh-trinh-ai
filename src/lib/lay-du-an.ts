import { getCollection } from 'astro:content';
import { locCongKhai, sapXep } from './du-an';

/** Tất cả bài dự án sẽ hiện: bỏ bài nháp khi build production, đã sắp xếp. */
export async function layDuAn() {
  return sapXep(locCongKhai(await getCollection('du-an'), import.meta.env.PROD));
}
