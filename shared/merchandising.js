/** Show the breadth of the catalog before repeating a category. */
export function balanceCategories(products, limit = products.length) {
  const categoryOrder = ['Audio', 'Smart Home', 'Wearables', 'Accessories', 'Lifestyle', 'Fan'];
  const categories = [...new Set([...categoryOrder, ...products.map(product => product.category)])];
  const groups = categories.map(category => products.filter(product => product.category === category));
  const result = [];
  for (let round = 0; result.length < limit; round++) {
    let added = false;
    for (const group of groups) {
      if (group[round] && result.length < limit) { result.push(group[round]); added = true; }
    }
    if (!added) break;
  }
  return result;
}
