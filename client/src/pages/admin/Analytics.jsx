import { useEffect, useState } from 'react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { adminApi } from '../../services/endpoints';
import { errorMessage } from '../../services/api';
import { Skeleton } from '../../components/ui/Skeleton';
import ErrorState from '../../components/ui/ErrorState';
import EmptyState from '../../components/ui/EmptyState';

const VIOLET = '#9484ff';
const CYAN = '#54d6e8';
const BLUE = '#60a5fa';
const tooltip = { contentStyle: { background: '#1a1c23', border: '1px solid #2d313c', borderRadius: 12, color: '#eaecf2', fontSize: 12 } };

export default function Analytics() {
  const [days, setDays] = useState(30);
  const [state, setState] = useState({ loading: true, error: '', data: null });

  const load = () => {
    setState((s) => ({ ...s, loading: true, error: '' }));
    adminApi.analytics(days).then((r) => setState({ loading: false, error: '', data: r.data })).catch((e) => setState({ loading: false, error: errorMessage(e), data: null }));
  };
  useEffect(load, [days]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="text-2xl font-bold">Visitor analytics</h1><p className="mt-1 text-sm text-muted">First-party, cookie-free counts. Visitors with Do Not Track on are not counted.</p></div>
        <label className="text-sm"><span className="sr-only">Time range</span>
          <select className="input !w-auto" value={days} onChange={(e) => setDays(Number(e.target.value))}>{[7, 30, 90].map((d) => <option key={d} value={d}>Last {d} days</option>)}</select></label>
      </div>

      <div className="mt-6">
        {state.loading ? <div className="grid gap-4 md:grid-cols-2">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-64" />)}</div>
          : state.error ? <ErrorState message={state.error} onRetry={load} />
          : state.data.totalViews === 0 ? <EmptyState title="No visits recorded yet">Page views will appear here once people visit your public site.</EmptyState>
          : (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="card p-5"><p className="font-display text-4xl font-bold text-gradient">{state.data.totalViews}</p><p className="text-sm text-muted">Page views</p></div>
                <div className="card p-5"><p className="font-display text-4xl font-bold text-gradient">{state.data.uniqueVisitors}</p><p className="text-sm text-muted">Unique visitor-days</p></div>
              </div>
              <section className="card p-5"><h2 className="mb-4 font-display text-lg font-bold">Views over time</h2>
                <div className="h-64" role="img" aria-label="Area chart of page views and visitors per day">
                  <ResponsiveContainer><AreaChart data={state.data.daily}>
                    <defs><linearGradient id="gv" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={VIOLET} stopOpacity={0.5} /><stop offset="100%" stopColor={VIOLET} stopOpacity={0} /></linearGradient></defs>
                    <CartesianGrid stroke="#2d313c" strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="date" tick={{ fill: '#949aaa', fontSize: 11 }} tickFormatter={(d) => d.slice(5)} /><YAxis allowDecimals={false} tick={{ fill: '#949aaa', fontSize: 11 }} width={32} />
                    <Tooltip {...tooltip} /><Area type="monotone" dataKey="views" name="Views" stroke={VIOLET} fill="url(#gv)" strokeWidth={2} /><Area type="monotone" dataKey="visitors" name="Visitors" stroke={CYAN} fill="none" strokeWidth={2} />
                  </AreaChart></ResponsiveContainer></div></section>
              <div className="grid gap-6 lg:grid-cols-2">
                <section className="card p-5"><h2 className="mb-4 font-display text-lg font-bold">Top pages</h2>
                  <div className="h-64"><ResponsiveContainer><BarChart data={state.data.topPages} layout="vertical" margin={{ left: 20 }}>
                    <XAxis type="number" allowDecimals={false} tick={{ fill: '#949aaa', fontSize: 11 }} /><YAxis type="category" dataKey="path" width={110} tick={{ fill: '#949aaa', fontSize: 11 }} />
                    <Tooltip {...tooltip} /><Bar dataKey="views" fill={BLUE} radius={[0, 6, 6, 0]} /></BarChart></ResponsiveContainer></div></section>
                <section className="card p-5"><h2 className="mb-4 font-display text-lg font-bold">Devices</h2>
                  <div className="h-64"><ResponsiveContainer><PieChart><Pie data={state.data.devices} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={3} label={({ name }) => name}>
                    {state.data.devices.map((d, i) => <Cell key={d.name} fill={[VIOLET, CYAN, BLUE][i % 3]} />)}</Pie><Tooltip {...tooltip} /></PieChart></ResponsiveContainer></div></section>
              </div>
              {state.data.referrers.length > 0 && <section className="card p-5"><h2 className="mb-3 font-display text-lg font-bold">Top referrers</h2>
                <ul className="divide-y divide-line text-sm">{state.data.referrers.map((r) => <li key={r.source} className="flex justify-between py-2"><span>{r.source}</span><span className="text-muted">{r.views}</span></li>)}</ul></section>}
            </div>
          )}
      </div>
    </div>
  );
}
