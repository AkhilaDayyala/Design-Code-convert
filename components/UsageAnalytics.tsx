
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const data = [
  { name: 'Mon', chat: 45, images: 12 },
  { name: 'Tue', chat: 52, images: 18 },
  { name: 'Wed', chat: 38, images: 15 },
  { name: 'Thu', chat: 65, images: 22 },
  { name: 'Fri', chat: 48, images: 30 },
  { name: 'Sat', chat: 24, images: 10 },
  { name: 'Sun', chat: 31, images: 14 },
];

const COLORS = ['#6366f1', '#a855f7'];

const UsageAnalytics: React.FC = () => {
  return (
    <div className="h-full space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: 'Total Requests', value: '1,284', change: '+12.5%', icon: 'fa-chart-line' },
          { label: 'Average Latency', value: '840ms', change: '-5.2%', icon: 'fa-clock' },
          { label: 'Studio Credits', value: '42.5k', change: '+2.4k', icon: 'fa-coins' }
        ].map((stat, i) => (
          <div key={i} className="bg-slate-900/50 p-6 rounded-3xl border border-slate-800 backdrop-blur-sm shadow-lg">
            <div className="flex justify-between items-start mb-4">
              <div className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center text-indigo-500">
                <i className={`fas ${stat.icon}`}></i>
              </div>
              <span className={`text-xs font-bold px-2 py-1 rounded-lg ${stat.change.startsWith('+') ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'}`}>
                {stat.change}
              </span>
            </div>
            <p className="text-slate-400 text-sm font-medium mb-1">{stat.label}</p>
            <p className="text-3xl font-bold text-white">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-slate-900/50 p-8 rounded-3xl border border-slate-800 backdrop-blur-sm shadow-xl flex-1">
        <h3 className="text-xl font-bold text-white mb-8">Weekly Activity Report</h3>
        <div className="h-[400px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#94a3b8', fontSize: 12 }} 
                dy={10}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#94a3b8', fontSize: 12 }} 
                dx={-10}
              />
              <Tooltip 
                cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '12px' }}
                itemStyle={{ fontSize: '12px' }}
              />
              <Bar dataKey="chat" radius={[6, 6, 0, 0]} barSize={24}>
                {data.map((entry, index) => (
                  <Cell key={`cell-chat-${index}`} fill={COLORS[0]} />
                ))}
              </Bar>
              <Bar dataKey="images" radius={[6, 6, 0, 0]} barSize={24}>
                {data.map((entry, index) => (
                  <Cell key={`cell-img-${index}`} fill={COLORS[1]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-8 flex justify-center gap-8">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-indigo-500"></div>
            <span className="text-sm text-slate-400">Model Chat Requests</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-purple-500"></div>
            <span className="text-sm text-slate-400">Image Generations</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UsageAnalytics;
