// Effective unit price: the sale price when the product is on sale, else the regular price.
export const getPrice = (p) =>
  p?.sale && p?.sale_price ? Number(p.sale_price) : Number(p?.price);
