// The tool the elements are shown with, as the catalogue lists it.
export const TOOL = { name: 'DESKAR SPMG 060204 TG LF6018', sku: 'RS-DESKAR-SPMG-060204-TG-LF6018', price: 90, facts: [['Material', 'Carbide'], ['Size', '060204'], ['Unit / pack', '1 insert'], ['Grade', 'LF6018']] };
export const facts = `<dl class="facts">${TOOL.facts.map(([t, v]) => `<div><dt>${t}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
export const factsCss = `
.facts { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 18px; padding: 14px 16px; border: 1px solid var(--line); border-radius: 12px; background: var(--surface); } .facts dt { color: var(--soft); font-size: 11.5px; } .facts dd { font-size: 14px; font-weight: 650; }
`;
