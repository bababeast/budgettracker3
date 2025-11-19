import React, { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { v4 as uuidv4 } from 'uuid';
const COLORS = ['#A3B18A','#C58989','#F5D0C5','#DDEBF7','#8FB8C8'];

export default function App(){
  const [incomes, setIncomes] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [goal, setGoal] = useState(500);
  const [name, setName] = useState('You');

  useEffect(()=>{
    const raw = localStorage.getItem('budgetos_data');
    if(raw){
      const parsed = JSON.parse(raw);
      setIncomes(parsed.incomes || []);
      setExpenses(parsed.expenses || []);
      setGoal(parsed.goal || 500);
      setName(parsed.name || 'You');
    } else {
      const sample = {
        incomes: [{id:uuidv4(), src:'Salary', amount:3000, date:new Date().toISOString().slice(0,10)}],
        expenses: [{id:uuidv4(), cat:'Food', amount:250, date:new Date().toISOString().slice(0,10)}],
        goal:500,
        name:'You'
      };
      localStorage.setItem('budgetos_data', JSON.stringify(sample));
      setIncomes(sample.incomes); setExpenses(sample.expenses); setGoal(sample.goal); setName(sample.name);
    }
  },[]);

  useEffect(()=>{
    const payload = {incomes, expenses, goal, name};
    try{ localStorage.setItem('budgetos_data', JSON.stringify(payload)); }catch(e){}
  },[incomes, expenses, goal, name]);

  const totalIncome = incomes.reduce((s,i)=>s + Number(i.amount || 0),0);
  const totalExpense = expenses.reduce((s,e)=>s + Number(e.amount || 0),0);
  const net = totalIncome - totalExpense;
  const progress = Math.max(0, Math.min(1, net / (goal || 1)));

  const addIncome = (src, amt) => setIncomes(prev=>[{id: uuidv4(), src, amount: Number(amt), date: new Date().toISOString().slice(0,10)}, ...prev]);
  const addExpense = (cat, amt) => setExpenses(prev=>[{id: uuidv4(), cat, amount: Number(amt), date: new Date().toISOString().slice(0,10)}, ...prev]);
  const removeIncome = (id)=> setIncomes(prev=>prev.filter(i=>i.id!==id));
  const removeExpense = (id)=> setExpenses(prev=>prev.filter(e=>e.id!==id));

  const categoryMap = {};
  expenses.forEach(e=>{ categoryMap[e.cat] = (categoryMap[e.cat]||0) + Number(e.amount); });
  const pieData = Object.keys(categoryMap).map(k=>({name:k, value: categoryMap[k]}));

  const monthlySeries = (()=>{
    const map = {};
    const formatMonth=(d)=>{ const dt=new Date(d); return dt.toLocaleString('default',{month:'short', year:'numeric'}); }
    incomes.forEach(i=>{ const m=formatMonth(i.date); map[m] = map[m] || {month:m, income:0, expense:0}; map[m].income += Number(i.amount); });
    expenses.forEach(e=>{ const m=formatMonth(e.date); map[m] = map[m] || {month:m, income:0, expense:0}; map[m].expense += Number(e.amount); });
    const arr = Object.values(map).sort((a,b)=> new Date(a.month) - new Date(b.month));
    return arr.length?arr: [{month:'Now', income:totalIncome, expense:totalExpense}];
  })();

  return (
    <div className="min-h-screen bg-[#F5EFE7] flex items-center justify-center p-6">
      <div className="w-full max-w-5xl bg-white rounded-2xl shadow-lg p-6 glass">
        <header className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-semibold text-[#3A3A3A]">BudgetOS — Personal Finance Hub</h1>
            <p className="text-sm text-gray-500">Simple. Calm. Actionable.</p>
          </div>
          <div className="text-right">
            <div className="text-xs text-gray-500">Hello,</div>
            <input className="border rounded px-2 py-1 text-sm mt-1" value={name} onChange={e=>setName(e.target.value)} />
          </div>
        </header>

        <main className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="col-span-1 bg-white p-4 rounded-lg shadow-sm">
            <h3 className="font-medium mb-3">Add Income</h3>
            <IncomeForm onAdd={addIncome} />
            <h3 className="font-medium mt-4 mb-3">Add Expense</h3>
            <ExpenseForm onAdd={addExpense} />
            <h3 className="font-medium mt-4 mb-2">Savings Goal</h3>
            <div className="flex items-center gap-2">
              <input type="number" value={goal} onChange={e=>setGoal(Number(e.target.value||0))} className="border rounded px-2 py-1 w-full" />
            </div>
          </div>

          <div className="col-span-1 md:col-span-2 bg-white p-4 rounded-lg shadow-sm">
            <div className="flex justify-between items-center mb-4">
              <div>
                <div className="text-sm text-gray-500">Total Income</div>
                <div className="text-2xl font-semibold">${totalIncome.toFixed(2)}</div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Total Expense</div>
                <div className="text-2xl font-semibold text-[#C58989]">${totalExpense.toFixed(2)}</div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Net</div>
                <div className={`text-2xl font-semibold ${net>=0? 'text-[#A3B18A]':'text-[#C58989]'}`}>${net.toFixed(2)}</div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div style={{height:220}}>
                <h4 className="text-sm font-medium mb-2">Spending by Category</h4>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={pieData} dataKey="value" nameKey="name" outerRadius={70} innerRadius={30}>
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div style={{height:220}}>
                <h4 className="text-sm font-medium mb-2">Monthly Net Trend</h4>
                <ResponsiveContainer width="100%" height={200}>
                  <AreaChart data={monthlySeries} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorNet" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#A3B18A" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#A3B18A" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="month" />
                    <YAxis />
                    <CartesianGrid strokeDasharray="3 3" />
                    <Tooltip />
                    <Area type="monotone" dataKey={(d)=> (d.income - d.expense)} stroke="#A3B18A" fillOpacity={1} fill="url(#colorNet)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="mt-4">
              <h4 className="text-sm font-medium mb-2">Progress to Goal</h4>
              <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
                <div style={{width: `${Math.round(progress*100)}%`}} className="h-4 bg-[#A3B18A]"></div>
              </div>
              <div className="text-sm text-gray-500 mt-2">{Math.round(progress*100)}% of ${goal}</div>
            </div>

            <div className="mt-6">
              <h4 className="text-sm font-medium mb-2">Recent Transactions</h4>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <div className="text-xs text-gray-500">Incomes</div>
                  <ul className="mt-2 space-y-2 max-h-40 overflow-auto">
                    {incomes.map(i=> (
                      <li key={i.id} className="flex justify-between items-center bg-[#F8F9F9] px-3 py-2 rounded">
                        <div>
                          <div className="text-sm font-medium">{i.src}</div>
                          <div className="text-xs text-gray-500">{i.date}</div>
                        </div>
                        <div className="text-sm">${Number(i.amount).toFixed(2)}</div>
                        <button onClick={()=>removeIncome(i.id)} className="text-xs text-red-500 ml-2">Remove</button>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <div className="text-xs text-gray-500">Expenses</div>
                  <ul className="mt-2 space-y-2 max-h-40 overflow-auto">
                    {expenses.map(e=> (
                      <li key={e.id} className="flex justify-between items-center bg-[#F8F9F9] px-3 py-2 rounded">
                        <div>
                          <div className="text-sm font-medium">{e.cat}</div>
                          <div className="text-xs text-gray-500">{e.date}</div>
                        </div>
                        <div className="text-sm text-[#C58989]">-${Number(e.amount).toFixed(2)}</div>
                        <button onClick={()=>removeExpense(e.id)} className="text-xs text-red-500 ml-2">Remove</button>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

          </div>
        </main>

        <footer className="mt-6 text-center text-sm text-gray-500">Made with care — BudgetOS. Export your data anytime from local storage.</footer>
      </div>
    </div>
  )
}

function IncomeForm({onAdd}){
  const [src, setSrc] = useState('Freelance');
  const [amt, setAmt] = useState('');
  return (
    <form onSubmit={e=>{ e.preventDefault(); if(!amt) return; onAdd(src, amt); setAmt(''); }} className="space-y-2">
      <select value={src} onChange={e=>setSrc(e.target.value)} className="w-full border rounded px-2 py-1">
        <option>Freelance</option>
        <option>Salary</option>
        <option>Reselling</option>
        <option>Gift</option>
        <option>Other</option>
      </select>
      <input value={amt} onChange={e=>setAmt(e.target.value)} placeholder="Amount" className="w-full border rounded px-2 py-1" />
      <button className="w-full bg-[#8FB8C8] text-white rounded py-2">Add Income</button>
    </form>
  )
}

function ExpenseForm({onAdd}){
  const [cat, setCat] = useState('Food');
  const [amt, setAmt] = useState('');
  return (
    <form onSubmit={e=>{ e.preventDefault(); if(!amt) return; onAdd(cat, amt); setAmt(''); }} className="space-y-2">
      <select value={cat} onChange={e=>setCat(e.target.value)} className="w-full border rounded px-2 py-1">
        <option>Food</option>
        <option>Rent</option>
        <option>Transport</option>
        <option>Entertainment</option>
        <option>Subscriptions</option>
      </select>
      <input value={amt} onChange={e=>setAmt(e.target.value)} placeholder="Amount" className="w-full border rounded px-2 py-1" />
      <button className="w-full bg-[#C58989] text-white rounded py-2">Add Expense</button>
    </form>
  )
}
