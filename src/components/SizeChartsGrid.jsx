import React, { useState, useEffect } from 'react';

const SIZE_CHARTS = [
  {
    id: 'adult',
    tabLabel: "Men's / Unisex",
    title: "Men's, Adult & Unisex Sizes",
    subtitle: "For men's and unisex jerseys, T-shirts, polos, tank tops, hoodies, sweatshirts and jackets.",
    caption: 'Snowtop Sports men & unisex size chart, body measurements in centimeters',
    columns: ['Size', 'Chest', 'Waist', 'Hips'],
    rows: [
      ['XS', '79-86', '66-74', '81-89'],
      ['S', '86-97', '74-81', '89-97'],
      ['M', '97-107', '81-86', '97-102'],
      ['L', '107-117', '86-91', '102-107'],
      ['XL', '117-127', '91-97', '107-112'],
      ['2XL', '127-137', '97-107', '112-122'],
      ['3XL', '137-147', '107-117', '122-132'],
      ['4XL', '147-157', '117-127', '132-142'],
      ['5XL', '157-168', '127-137', '142-152']
    ]
  },
  {
    id: 'womens',
    tabLabel: "Women's Sizes",
    title: "Women's Sizes",
    subtitle: "For women's cut jerseys, tops, tank tops, hoodies and jackets.",
    caption: "Snowtop Sports women's size chart, body measurements in centimeters",
    columns: ['Size', 'Chest', 'Waist', 'Hips'],
    rows: [
      ['XS', '79-84', '61-66', '86-91'],
      ['S', '84-89', '66-71', '91-97'],
      ['M', '89-94', '71-76', '97-102'],
      ['L', '94-102', '76-84', '102-109'],
      ['XL', '102-109', '84-91', '109-117'],
      ['2XL', '109-117', '91-99', '117-124'],
      ['3XL', '117-124', '99-107', '124-132']
    ]
  },
  {
    id: 'youth',
    tabLabel: 'Youth Sizes',
    title: 'Youth Sizes',
    subtitle: 'For youth jerseys, shorts and training wear. Go by height first, then check the chest.',
    caption: 'Snowtop Sports youth size chart, body measurements in centimeters',
    columns: ['Size', 'Height', 'Chest', 'Waist'],
    rows: [
      ['YXXS', '107-117', '56-61', '52-56'],
      ['YXS', '117-127', '61-66', '56-60'],
      ['YS', '127-137', '66-71', '60-64'],
      ['YM', '137-147', '71-76', '64-69'],
      ['YL', '147-157', '76-81', '69-74'],
      ['YXL', '157-168', '81-86', '74-79']
    ]
  }
];

function SizeChartTable({ chart }) {
  return (
    <div id={`size-chart-${chart.id}`} className="rounded-2xl border border-outline bg-surface overflow-hidden shadow-sm scroll-mt-24">
      <div className="p-4 sm:p-5 border-b border-outline">
        <h3 className="font-headline text-lg sm:text-xl uppercase text-on-surface tracking-wide">
          {chart.title}
        </h3>
        <p className="text-xs sm:text-sm text-on-surface-variant mt-1">{chart.subtitle}</p>
        <p className="text-[11px] font-label font-semibold text-on-surface mt-2.5">{chart.caption}</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-xs text-left font-mono">
          <thead className="bg-primary-black text-pure-white uppercase font-label">
            <tr>
              {chart.columns.map((col, idx) => (
                <th key={col} className={`px-4 py-3 tracking-wider ${idx === 0 ? 'w-24' : ''}`}>
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-outline">
            {chart.rows.map((row, rIdx) => (
              <tr key={row[0]} className={rIdx % 2 === 1 ? 'bg-surface-container-low/60' : 'bg-surface'}>
                {row.map((cell, cIdx) => (
                  <td
                    key={cIdx}
                    className={`px-4 py-2.5 ${cIdx === 0 ? 'font-bold text-athletic-red' : 'text-on-surface'}`}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/**
 * Displays all official Snowtop Sports size charts (Men's/Unisex, Women's, Youth in cm).
 * Supports stacked mode (page section) and tabbed mode (compact modal).
 */
export default function SizeChartsGrid({ mode = 'stacked', initialTab = 'adult' }) {
  const [activeTab, setActiveTab] = useState(initialTab || 'adult');

  useEffect(() => {
    if (initialTab && SIZE_CHARTS.some((c) => c.id === initialTab)) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  if (mode === 'tabs') {
    const selected = SIZE_CHARTS.find((c) => c.id === activeTab) || SIZE_CHARTS[0];
    return (
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-2">
          {SIZE_CHARTS.map((chart) => (
            <button
              key={chart.id}
              type="button"
              onClick={() => setActiveTab(chart.id)}
              className={`px-4 py-2 rounded-full font-label text-xs uppercase tracking-wider border transition-colors ${
                activeTab === chart.id
                  ? 'bg-primary text-on-primary border-athletic-red'
                  : 'bg-surface-container-low text-on-surface border-outline hover:border-athletic-red'
              }`}
            >
              {chart.tabLabel}
            </button>
          ))}
        </div>
        <SizeChartTable chart={selected} />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6">
      {SIZE_CHARTS.map((chart) => (
        <SizeChartTable key={chart.id} chart={chart} />
      ))}
    </div>
  );
}
