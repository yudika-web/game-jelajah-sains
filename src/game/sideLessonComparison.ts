export function comparison(id: string, caption: string, headings: readonly string[], rows: readonly (readonly (string | number)[])[]) {
  if (!rows.length) return '';
  return `<div class="table-scroll side-scale"><table id="${id}" class="side-comparison"><caption>${caption}</caption>
    <thead><tr>${headings.map(label => `<th scope="col">${label}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(([name, ...values]) =>
      `<tr><th scope="row">${name}</th>${values.map(value => `<td>${value}</td>`).join('')}</tr>`).join('')}</tbody>
    </table></div>`;
}
