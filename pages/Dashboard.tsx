
import React, { useState, useMemo } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  PieChart,
  Pie
} from 'recharts';
import { TrendingUp, TrendingDown, Wallet, Calendar, Info } from 'lucide-react';
import { Expense, Budget, CATEGORY_COLORS, CATEGORIES, UserProfile } from '../types';
import { useSettings } from '../context/SettingsContext';

interface DashboardProps {
  expenses: Expense[];
  budgets: Budget[];
  user?: UserProfile | null;
}

const Dashboard: React.FC<DashboardProps> = ({ expenses, budgets, user }) => {
  const { t, formatPrice, theme, language, currency } = useSettings();
  
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const years = useMemo(() => {
    const startYear = 2020;
    const currentYear = new Date().getFullYear();
    const range = [];
    for (let i = currentYear + 1; i >= startYear; i--) range.push(i);
    return range;
  }, []);

  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const filteredExpenses = useMemo(() => {
    return expenses.filter(exp => {
      const d = new Date(exp.date);
      return d.getMonth() === selectedMonth && d.getFullYear() === selectedYear;
    });
  }, [expenses, selectedMonth, selectedYear]);

  const totalSpent = filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);
  const totalBudget = budgets.reduce((sum, b) => sum + b.amount, 0);
  
  const categoryData = CATEGORIES.map(cat => ({
    name: cat,
    value: filteredExpenses
      .filter(exp => exp.category === cat)
      .reduce((sum, exp) => sum + exp.amount, 0)
  })).filter(d => d.value > 0);

  const compareData = CATEGORIES.map(cat => {
    const budget = budgets.find(b => b.category === cat)?.amount || 0;
    const spent = filteredExpenses
      .filter(exp => exp.category === cat)
      .reduce((sum, exp) => sum + exp.amount, 0);
    return {
      name: cat,
      Budget: budget,
      Spent: spent
    };
  }).filter(d => d.Budget > 0 || d.Spent > 0);

  // Ring Pie Chart (Donut Chart) visualization
  const SpendingRingChart = () => {
    if (categoryData.length === 0) {
      return (
        <div className="h-full flex flex-col items-center justify-center text-slate-400 gap-2">
          <Info className="w-8 h-8 opacity-20" />
          <p className="text-sm font-medium">No spending data for this period</p>
        </div>
      );
    }

    return (
      <div className="h-[300px] w-full relative">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={categoryData}
              cx="50%"
              cy="50%"
              innerRadius={70}
              outerRadius={100}
              paddingAngle={5}
              dataKey="value"
              stroke="none"
              animationBegin={0}
              animationDuration={1500}
            >
              {categoryData.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={CATEGORY_COLORS[entry.name as keyof typeof CATEGORY_COLORS]} 
                  className="outline-none"
                />
              ))}
            </Pie>
            <Tooltip
              formatter={(value: number) => formatPrice(value)}
              contentStyle={{
                backgroundColor: theme === 'dark' ? '#0f172a' : '#fff',
                border: 'none',
                borderRadius: '12px',
                boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                color: theme === 'dark' ? '#fff' : '#000'
              }}
              itemStyle={{ color: theme === 'dark' ? '#fff' : '#000' }}
            />
          </PieChart>
        </ResponsiveContainer>
        {/* Center label for the Ring Chart */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{t('totalSpent')}</span>
          <span className="text-xl font-black text-slate-900 dark:text-white">{formatPrice(totalSpent)}</span>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white flex items-center gap-3">
            {t('welcome')}, <span className="text-indigo-600">{user?.username || 'User'}</span>!
          </h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium">Here's your financial overview.</p>
        </div>
        
        {/* Period Selectors */}
        <div className="flex items-center gap-3 bg-white dark:bg-slate-900 p-2 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <Calendar className="w-5 h-5 text-indigo-500 ml-2" />
          <select 
            value={selectedMonth} 
            onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
            className="bg-transparent text-sm font-bold text-slate-700 dark:text-white border-none focus:ring-0 outline-none cursor-pointer"
          >
            {months.map((m, i) => <option key={m} value={i} className="bg-slate-900 dark:bg-slate-950">{m}</option>)}
          </select>
          <div className="w-px h-6 bg-slate-200 dark:bg-slate-700 mx-1" />
          <select 
            value={selectedYear} 
            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
            className="bg-transparent text-sm font-bold text-slate-700 dark:text-white border-none focus:ring-0 outline-none cursor-pointer pr-4"
          >
            {years.map(y => <option key={y} value={y} className="bg-slate-900 dark:bg-slate-950">{y}</option>)}
          </select>
        </div>
      </header>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-2xl">
              <TrendingDown className="w-6 h-6" />
            </div>
            <span className="text-slate-500 dark:text-slate-400 font-black text-xs uppercase tracking-widest">{t('totalSpent')}</span>
          </div>
          <div className="text-3xl font-black text-slate-900 dark:text-white">{formatPrice(totalSpent)}</div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-2xl">
              <Wallet className="w-6 h-6" />
            </div>
            <span className="text-slate-500 dark:text-slate-400 font-black text-xs uppercase tracking-widest">{t('monthlyBudget')}</span>
          </div>
          <div className="text-3xl font-black text-slate-900 dark:text-white">{formatPrice(totalBudget)}</div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-2xl">
              <TrendingUp className="w-6 h-6" />
            </div>
            <span className="text-slate-500 dark:text-slate-400 font-black text-xs uppercase tracking-widest">{t('remaining')}</span>
          </div>
          <div className="text-3xl font-black text-slate-900 dark:text-white">
            {formatPrice(Math.max(0, totalBudget - totalSpent))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Ring Chart Spending Breakdown */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <h3 className="text-xl font-black text-slate-800 dark:text-white tracking-tight mb-6">Spending Distribution</h3>
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="w-full md:w-1/2">
              <SpendingRingChart />
            </div>
            <div className="w-full md:w-1/2 space-y-3">
              {categoryData.map(cat => (
                <div key={cat.name} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: CATEGORY_COLORS[cat.name as keyof typeof CATEGORY_COLORS] }} 
                    />
                    <span className="font-semibold text-slate-700 dark:text-slate-300">{cat.name}</span>
                  </div>
                  <span className="font-bold text-slate-900 dark:text-white">{formatPrice(cat.value)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Budget vs Actual */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <h3 className="text-xl font-black text-slate-800 dark:text-white mb-8 tracking-tight">Budget Performance</h3>
          <div className="h-[400px]">
            {compareData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart layout="vertical" data={compareData} margin={{ left: 20, right: 30 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke={theme === 'dark' ? '#1e293b' : '#f1f5f9'} />
                  <XAxis type="number" hide />
                  <YAxis 
                    dataKey="name" 
                    type="category" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 12, fontWeight: 700, fill: theme === 'dark' ? '#94a3b8' : '#64748b' }} 
                    width={90} 
                  />
                  <Tooltip 
                    formatter={(value: number) => formatPrice(value)} 
                    contentStyle={{ 
                      backgroundColor: theme === 'dark' ? '#0f172a' : '#fff', 
                      border: 'none', 
                      borderRadius: '16px', 
                      boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                      color: theme === 'dark' ? '#fff' : '#000'
                    }} 
                    itemStyle={{ color: theme === 'dark' ? '#fff' : '#000' }}
                  />
                  <Bar dataKey="Budget" fill={theme === 'dark' ? '#334155' : '#cbd5e1'} radius={[0, 6, 6, 0]} barSize={12} />
                  <Bar dataKey="Spent" fill="#4f46e5" radius={[0, 6, 6, 0]} barSize={12} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 gap-2">
                <p className="text-sm font-medium italic">Set some budgets to see comparison</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
