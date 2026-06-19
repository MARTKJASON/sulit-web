/**
 * EN + Cebuano dictionaries (FR-010). Cebuano is first-draft (natural
 * Bisaya-English code-switching acceptable until native review).
 */
export type Lang = 'en' | 'ceb';

export const dictionaries = {
  en: {
    nav: {
      dashboard: 'Dashboard',
      income: 'Income',
      expenses: 'Expenses',
      bills: 'Bills',
      savings: 'Savings',
      debts: 'Debts',
      goals: 'Goals',
      reports: 'Reports',
      signOut: 'Sign out',
    },
    dashboard: {
      title: 'Budget for this period',
      welcome: 'Welcome to Sulit',
      setupHint: 'Set your salary / allowance and target end date to start budgeting.',
      setupCta: 'Set up your budget →',
      warning: 'Heads up — at this pace your funds run out around',
      beforePayday: 'day(s) before payday. Try keeping to',
      perDay: '/day.',
      income: 'Income (incl. extra)',
      committed: 'Committed (bills/savings/debt)',
      spent: 'Spent so far',
      remaining: 'Remaining',
      safeToSpend: 'Safe to spend / day',
      daysLeft: 'Days left',
      runOut: 'Projected run-out',
    },
  },
  ceb: {
    nav: {
      dashboard: 'Dashboard',
      income: 'Kita',
      expenses: 'Gasto',
      bills: 'Bayronon',
      savings: 'Tigom',
      debts: 'Utang',
      goals: 'Tumong',
      reports: 'Report',
      signOut: 'Mogawas',
    },
    dashboard: {
      title: 'Badyet para ani nga period',
      welcome: 'Maayong pag-abot sa Sulit',
      setupHint: 'I-set ang imong suweldo / allowance ug target nga petsa para magsugod sa pag-badyet.',
      setupCta: 'I-set up ang imong badyet →',
      warning: 'Pagbantay — sa kini nga paspas, mahurot ang imong kwarta duol sa',
      beforePayday: 'ka adlaw sa wala pa ang sweldo. Sulayi nga mag-',
      perDay: '/adlaw.',
      income: 'Kita (apil ekstra)',
      committed: 'Nakagahin (bayronon/tigom/utang)',
      spent: 'Nagasto na',
      remaining: 'Nahabilin',
      safeToSpend: 'Safe nga gasto / adlaw',
      daysLeft: 'Adlaw nahabilin',
      runOut: 'Banabana nga mahurot',
    },
  },
} as const;
