import React from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area, BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';

const COLORS = ['#2563EB', '#D94E28', '#65A30D', '#7C3AED'];
const inr = (value) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Number(value) || 0);
const compact = (value) => new Intl.NumberFormat('en-IN', { notation: 'compact', maximumFractionDigits: 1 }).format(Number(value) || 0);

export default function FinancialChart({ kind, data = [], ink = '#141413', chartType = 'bar' }) {
  if (kind === 'pie') return <ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={data} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={46} outerRadius={72} paddingAngle={2}>{data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip formatter={inr} /><Legend wrapperStyle={{ fontSize: '11px' }} /></PieChart></ResponsiveContainer>;
  const keys = data[0] ? Object.keys(data[0]).filter((key) => !['name', 'year'].includes(key)) : [];
  const axes = <><CartesianGrid strokeDasharray="3 3" stroke={ink} strokeOpacity={0.12} /><XAxis dataKey={data[0]?.name !== undefined ? 'name' : 'year'} tick={{ fontSize: 10, fill: ink }} /><YAxis tickFormatter={compact} tick={{ fontSize: 10, fill: ink }} width={46} /><Tooltip formatter={inr} /><Legend /></>;
  if (kind === 'investment-compare') return <ResponsiveContainer width="100%" height="100%"><LineChart data={data}>{axes}{keys.map((key, i) => <Line key={key} type="monotone" dataKey={key} stroke={COLORS[i % COLORS.length]} strokeWidth={2.5} dot={false} />)}</LineChart></ResponsiveContainer>;
  if (kind === 'loan-compare') {
    const rows = data.map((item) => ({ name: item.name, Principal: Math.round(item.totalPrincipal), Interest: Math.round(item.totalInterest) }));
    return <ResponsiveContainer width="100%" height="100%"><BarChart data={rows}>{axes}<Bar dataKey="Principal" fill={COLORS[0]} /><Bar dataKey="Interest" fill={COLORS[1]} /></BarChart></ResponsiveContainer>;
  }
  if (chartType === 'area') return <ResponsiveContainer width="100%" height="100%"><AreaChart data={data}>{axes}{keys.map((key, i) => <Area key={key} type="monotone" dataKey={key} stroke={COLORS[i % COLORS.length]} fill={COLORS[i % COLORS.length]} fillOpacity={0.25} />)}</AreaChart></ResponsiveContainer>;
  return <ResponsiveContainer width="100%" height="100%"><BarChart data={data}>{axes}{keys.map((key, i) => <Bar key={key} dataKey={key} stackId="a" fill={COLORS[i % COLORS.length]} />)}</BarChart></ResponsiveContainer>;
}
