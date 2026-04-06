import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip,
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Legend
} from 'recharts';
import { 
  Wallet, 
  Percent, 
  Calendar, 
  TrendingUp, 
  PieChart as PieChartIcon, 
  Table as TableIcon,
  ArrowRightLeft,
  Info,
  ChevronDown,
  ChevronUp,
  Download
} from 'lucide-react';
import { cn, calculateEMI, formatCurrency } from '@/src/lib/utils';
import { Slider } from '@/src/components/Slider';
import { SummaryCard } from '@/src/components/SummaryCard';

// --- Types ---
interface AmortizationItem {
  month: number;
  year: number;
  emi: number;
  principal: number;
  interest: number;
  balance: number;
}

export default function App() {
  // --- State ---
  const [loanAmount, setLoanAmount] = useState(2500000);
  const [interestRate, setInterestRate] = useState(8.5);
  const [tenure, setTenure] = useState(15);
  const [activeTab, setActiveTab] = useState<'visual' | 'table'>('visual');
  const [compareMode, setCompareMode] = useState(false);
  
  // Scenario B (for comparison)
  const [loanAmountB, setLoanAmountB] = useState(2500000);
  const [interestRateB, setInterestRateB] = useState(7.5);
  const [tenureB, setTenureB] = useState(20);

  // --- Calculations ---
  const calculateData = (p: number, r: number, t: number) => {
    const emi = calculateEMI(p, r, t);
    const totalPayment = emi * t * 12;
    const totalInterest = totalPayment - p;
    
    // Amortization Schedule
    const schedule: AmortizationItem[] = [];
    let remainingBalance = p;
    const monthlyRate = r / 12 / 100;
    
    for (let i = 1; i <= t * 12; i++) {
      const interest = remainingBalance * monthlyRate;
      const principal = emi - interest;
      remainingBalance -= principal;
      
      schedule.push({
        month: i,
        year: Math.ceil(i / 12),
        emi,
        principal,
        interest,
        balance: Math.max(0, remainingBalance)
      });
    }

    // Yearly Data for Chart
    const yearlyData = [];
    for (let y = 0; y <= t; y++) {
      const yearEndItem = schedule.find(item => item.month === y * 12);
      yearlyData.push({
        year: `Year ${y}`,
        balance: y === 0 ? p : yearEndItem?.balance || 0,
        principalPaid: y === 0 ? 0 : p - (yearEndItem?.balance || 0),
      });
    }

    return { emi, totalPayment, totalInterest, schedule, yearlyData };
  };

  const dataA = useMemo(() => calculateData(loanAmount, interestRate, tenure), [loanAmount, interestRate, tenure]);
  const dataB = useMemo(() => calculateData(loanAmountB, interestRateB, tenureB), [loanAmountB, interestRateB, tenureB]);

  const pieData = [
    { name: 'Principal', value: loanAmount, color: '#0c91eb' },
    { name: 'Interest', value: dataA.totalInterest, color: '#bae0fd' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/70 backdrop-blur-xl border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-brand-600 rounded-2xl flex items-center justify-center shadow-lg shadow-brand-200">
              <TrendingUp className="text-white w-6 h-6" />
            </div>
            <h1 className="text-2xl font-bold font-display tracking-tight text-slate-900">EMI Planner</h1>
          </div>
          
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setCompareMode(!compareMode)}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all",
                compareMode 
                  ? "bg-brand-600 text-white shadow-lg shadow-brand-200" 
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              )}
            >
              <ArrowRightLeft size={16} />
              {compareMode ? "Comparing Scenarios" : "Compare Scenarios"}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Inputs */}
          <div className="lg:col-span-4 space-y-6">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="glass-card p-8 rounded-[2.5rem] space-y-8"
            >
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-6 bg-brand-600 rounded-full" />
                <h2 className="text-lg font-bold text-slate-900 font-display">Loan Configuration</h2>
              </div>

              <Slider 
                label="Loan Amount" 
                value={loanAmount} 
                min={100000} 
                max={10000000} 
                step={50000}
                prefix="₹"
                onChange={setLoanAmount}
              />

              <Slider 
                label="Interest Rate" 
                value={interestRate} 
                min={1} 
                max={20} 
                step={0.1}
                suffix="%"
                onChange={setInterestRate}
              />

              <Slider 
                label="Tenure" 
                value={tenure} 
                min={1} 
                max={30} 
                step={1}
                suffix=" Years"
                onChange={setTenure}
              />

              <div className="pt-4 border-t border-slate-100">
                <div className="bg-slate-50 rounded-2xl p-4 flex items-start gap-3">
                  <Info className="text-brand-500 w-5 h-5 mt-0.5 shrink-0" />
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Adjust the sliders to see real-time impact on your monthly payments and total interest.
                  </p>
                </div>
              </div>
            </motion.div>

            {compareMode && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="glass-card p-8 rounded-[2.5rem] space-y-8 border-brand-200 bg-brand-50/30"
              >
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-2 h-6 bg-brand-400 rounded-full" />
                  <h2 className="text-lg font-bold text-slate-900 font-display">Scenario B</h2>
                </div>

                <Slider 
                  label="Interest Rate (B)" 
                  value={interestRateB} 
                  min={1} 
                  max={20} 
                  step={0.1}
                  suffix="%"
                  onChange={setInterestRateB}
                />

                <Slider 
                  label="Tenure (B)" 
                  value={tenureB} 
                  min={1} 
                  max={30} 
                  step={1}
                  suffix=" Years"
                  onChange={setTenureB}
                />
              </motion.div>
            )}
          </div>

          {/* Right Column: Results & Viz */}
          <div className="lg:col-span-8 space-y-8">
            
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <SummaryCard 
                title="Monthly EMI" 
                value={formatCurrency(dataA.emi)} 
                icon={<Wallet size={20} />}
                description="Your fixed monthly obligation"
                delay={0.1}
              />
              <SummaryCard 
                title="Total Interest" 
                value={formatCurrency(dataA.totalInterest)} 
                icon={<Percent size={20} />}
                description="Cost of borrowing"
                delay={0.2}
              />
              <SummaryCard 
                title="Total Payment" 
                value={formatCurrency(dataA.totalPayment)} 
                icon={<Calendar size={20} />}
                description="Principal + Interest"
                delay={0.3}
              />
            </div>

            {/* Comparison Overlay if active */}
            {compareMode && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="grid grid-cols-1 md:grid-cols-3 gap-6"
              >
                <div className="px-6 py-4 bg-white rounded-3xl border border-brand-100 shadow-sm flex flex-col">
                  <span className="text-[10px] font-bold text-brand-500 uppercase">Scenario B EMI</span>
                  <span className="text-xl font-bold text-slate-700">{formatCurrency(dataB.emi)}</span>
                  <span className={cn(
                    "text-xs font-bold mt-1",
                    dataB.emi < dataA.emi ? "text-emerald-500" : "text-rose-500"
                  )}>
                    {dataB.emi < dataA.emi ? "↓ Save " : "↑ Extra "}
                    {formatCurrency(Math.abs(dataA.emi - dataB.emi))}
                  </span>
                </div>
                <div className="px-6 py-4 bg-white rounded-3xl border border-brand-100 shadow-sm flex flex-col">
                  <span className="text-[10px] font-bold text-brand-500 uppercase">Scenario B Interest</span>
                  <span className="text-xl font-bold text-slate-700">{formatCurrency(dataB.totalInterest)}</span>
                  <span className={cn(
                    "text-xs font-bold mt-1",
                    dataB.totalInterest < dataA.totalInterest ? "text-emerald-500" : "text-rose-500"
                  )}>
                    {dataB.totalInterest < dataA.totalInterest ? "↓ Save " : "↑ Extra "}
                    {formatCurrency(Math.abs(dataA.totalInterest - dataB.totalInterest))}
                  </span>
                </div>
                <div className="px-6 py-4 bg-white rounded-3xl border border-brand-100 shadow-sm flex flex-col">
                  <span className="text-[10px] font-bold text-brand-500 uppercase">Scenario B Total</span>
                  <span className="text-xl font-bold text-slate-700">{formatCurrency(dataB.totalPayment)}</span>
                  <span className={cn(
                    "text-xs font-bold mt-1",
                    dataB.totalPayment < dataA.totalPayment ? "text-emerald-500" : "text-rose-500"
                  )}>
                    {dataB.totalPayment < dataA.totalPayment ? "↓ Save " : "↑ Extra "}
                    {formatCurrency(Math.abs(dataA.totalPayment - dataB.totalPayment))}
                  </span>
                </div>
              </motion.div>
            )}

            {/* Main Content Tabs */}
            <div className="glass-card rounded-[2.5rem] overflow-hidden">
              <div className="flex items-center justify-between px-8 py-6 border-b border-slate-100">
                <div className="flex gap-1 bg-slate-100 p-1 rounded-2xl">
                  <button 
                    onClick={() => setActiveTab('visual')}
                    className={cn(
                      "flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all",
                      activeTab === 'visual' ? "bg-white text-brand-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
                    )}
                  >
                    <PieChartIcon size={18} />
                    Visual Insights
                  </button>
                  <button 
                    onClick={() => setActiveTab('table')}
                    className={cn(
                      "flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all",
                      activeTab === 'table' ? "bg-white text-brand-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
                    )}
                  >
                    <TableIcon size={18} />
                    Amortization
                  </button>
                </div>
                
                <button className="p-3 text-slate-400 hover:text-brand-600 hover:bg-brand-50 rounded-2xl transition-all">
                  <Download size={20} />
                </button>
              </div>

              <div className="p-8 min-h-[400px]">
                <AnimatePresence mode="wait">
                  {activeTab === 'visual' ? (
                    <motion.div 
                      key="visual"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="grid grid-cols-1 md:grid-cols-2 gap-12"
                    >
                      {/* Pie Chart */}
                      <div className="space-y-6">
                        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest text-center">Payment Breakdown</h3>
                        <div className="h-64 relative">
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie
                                data={pieData}
                                cx="50%"
                                cy="50%"
                                innerRadius={70}
                                outerRadius={90}
                                paddingAngle={8}
                                dataKey="value"
                                stroke="none"
                              >
                                {pieData.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                              </Pie>
                              <RechartsTooltip 
                                contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }}
                                formatter={(value: number) => formatCurrency(value)}
                              />
                            </PieChart>
                          </ResponsiveContainer>
                          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                            <span className="text-[10px] font-bold text-slate-400 uppercase">Interest</span>
                            <span className="text-xl font-bold text-slate-900">
                              {((dataA.totalInterest / dataA.totalPayment) * 100).toFixed(1)}%
                            </span>
                          </div>
                        </div>
                        <div className="flex justify-center gap-8">
                          {pieData.map((item) => (
                            <div key={item.name} className="flex items-center gap-2">
                              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                              <span className="text-xs font-bold text-slate-600">{item.name}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Area Chart */}
                      <div className="space-y-6">
                        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest text-center">Balance Over Time</h3>
                        <div className="h-64 chart-container">
                          <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={dataA.yearlyData}>
                              <defs>
                                <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="5%" stopColor="#0c91eb" stopOpacity={0.3}/>
                                  <stop offset="95%" stopColor="#0c91eb" stopOpacity={0}/>
                                </linearGradient>
                              </defs>
                              <CartesianGrid strokeDasharray="3 3" vertical={false} />
                              <XAxis 
                                dataKey="year" 
                                axisLine={false} 
                                tickLine={false} 
                                tick={{ fontSize: 10, fontWeight: 600, fill: '#94a3b8' }}
                                dy={10}
                              />
                              <YAxis 
                                hide 
                              />
                              <RechartsTooltip 
                                contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }}
                                formatter={(value: number) => formatCurrency(value)}
                              />
                              <Area 
                                type="monotone" 
                                dataKey="balance" 
                                stroke="#0c91eb" 
                                strokeWidth={3}
                                fillOpacity={1} 
                                fill="url(#colorBalance)" 
                              />
                            </AreaChart>
                          </ResponsiveContainer>
                        </div>
                        <p className="text-[10px] text-center text-slate-400 font-medium italic">
                          Visualize how your principal balance reduces over the loan tenure.
                        </p>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div 
                      key="table"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="overflow-x-auto"
                    >
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-slate-100">
                            <th className="py-4 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Year</th>
                            <th className="py-4 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Principal</th>
                            <th className="py-4 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Interest</th>
                            <th className="py-4 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Balance</th>
                          </tr>
                        </thead>
                        <tbody>
                          {dataA.yearlyData.slice(1).map((item, idx) => (
                            <tr key={idx} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                              <td className="py-4 px-4 font-bold text-slate-700">{item.year}</td>
                              <td className="py-4 px-4 text-slate-600 font-medium">
                                {formatCurrency(dataA.schedule[idx * 12]?.principal * 12)}
                              </td>
                              <td className="py-4 px-4 text-slate-600 font-medium">
                                {formatCurrency(dataA.schedule[idx * 12]?.interest * 12)}
                              </td>
                              <td className="py-4 px-4 text-brand-600 font-bold">
                                {formatCurrency(item.balance)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Scenario Insights */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-emerald-50/50 border border-emerald-100 p-6 rounded-3xl">
                <h4 className="text-emerald-700 font-bold flex items-center gap-2 mb-2">
                  <TrendingUp size={18} />
                  Early Payoff Tip
                </h4>
                <p className="text-sm text-emerald-600 leading-relaxed">
                  Paying just 5% extra every month can reduce your tenure by nearly {Math.floor(tenure * 0.2)} years and save you lakhs in interest.
                </p>
              </div>
              <div className="bg-brand-50/50 border border-brand-100 p-6 rounded-3xl">
                <h4 className="text-brand-700 font-bold flex items-center gap-2 mb-2">
                  <ArrowRightLeft size={18} />
                  Comparison Insight
                </h4>
                <p className="text-sm text-brand-600 leading-relaxed">
                  {interestRate > 9 ? "Your interest rate is on the higher side. Consider refinancing if market rates drop below 8%." : "You have a competitive interest rate. Focus on maintaining a good credit score."}
                </p>
              </div>
            </div>

          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-20 border-t border-slate-200 py-10 text-center">
        <p className="text-slate-400 text-sm font-medium">
          &copy; 2026 EMI Planner. Designed for financial clarity.
        </p>
      </footer>
    </div>
  );
}
