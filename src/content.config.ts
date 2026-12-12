import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { taoSchemaDuAn } from './lib/schema';

const duAn = defineCollection({
  loader: glob({ pattern: '*.mdx', base: './src/content/du-an' }),
  schema: ({ image }) => taoSchemaDuAn(image),
});

export const collections = { 'du-an': duAn };
