import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar, PieChart, Pie, Cell, Legend } from 'recharts';
const COLORS = ['#4f46e5', '#06b6d4', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#ec4899', '#64748b'];
export const VisitsChart = ({ data }) => (
  <ResponsiveContainer width="100%" height={280}><AreaChart data={data}><CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
    <XAxis dataKey="label" fontSize={11} /><YAxis allowDecimals={false} fontSize={11} /><Tooltip /><Legend />
    <Area name="Page views" dataKey="views" stroke="#4f46e5" fill="#4f46e533" /><Area name="Unique IPs" dataKey="ips" stroke="#06b6d4" fill="#06b6d433" /></AreaChart></ResponsiveContainer>);
export const CountryChart = ({ data }) => (
  <ResponsiveContainer width="100%" height={280}><BarChart data={data} layout="vertical" margin={{ left: 20 }}><CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
    <XAxis type="number" allowDecimals={false} fontSize={11} /><YAxis type="category" dataKey="name" width={100} fontSize={11} /><Tooltip />
    <Bar name="Visits" dataKey="value" fill="#4f46e5" radius={[0, 4, 4, 0]} /></BarChart></ResponsiveContainer>);
export const PieCard = ({ data }) => (
  <ResponsiveContainer width="100%" height={280}><PieChart><Pie data={data} dataKey="value" nameKey="name" innerRadius={55} outerRadius={95} paddingAngle={2}>
    {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip /><Legend /></PieChart></ResponsiveContainer>);
