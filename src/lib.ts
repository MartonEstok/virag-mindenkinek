import data from './content/products.json';

export type Size = { name: string; price: number };
export type Product = {
  slug: string; name: string; category: string; description: string; images: string[]; sizes: Size[]; tag?: string; placeholder?: boolean;
};
export const products = data.products as Product[];
export const categories = data.categories as string[];
export const featuredSlugs = data.featured as string[];
export const delivery = { fee: data.deliveryFee as number, freeFrom: data.freeDeliveryFrom as number };

/** 12 900 Ft (non-breaking spaces) */
export function ft(n: number): string {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' Ft';
}
export const fromPrice = (p: Product) => Math.min(...p.sizes.map((s) => s.price));
