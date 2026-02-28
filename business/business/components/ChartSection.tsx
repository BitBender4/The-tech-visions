"use client";

import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    AreaChart,
    Area,
    BarChart,
    Bar
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./Card";

const data = [
    { name: "Mon", engagement: 4000, reach: 2400 },
    { name: "Tue", engagement: 3000, reach: 1398 },
    { name: "Wed", engagement: 2000, reach: 9800 },
    { name: "Thu", engagement: 2780, reach: 3908 },
    { name: "Fri", engagement: 1890, reach: 4800 },
    { name: "Sat", engagement: 2390, reach: 3800 },
    { name: "Sun", engagement: 3490, reach: 4300 },
];

const performanceData = [
    { platform: "LinkedIn", posts: 45, value: 85 },
    { platform: "X (Twitter)", posts: 32, value: 65 },
    { platform: "Instagram", posts: 28, value: 92 },
    { platform: "TikTok", posts: 12, value: 78 },
];

export function ChartSection() {
    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card className="p-2 border-none shadow-premium bg-white dark:bg-zinc-900/40">
                <CardHeader>
                    <CardTitle>Engagement Growth</CardTitle>
                    <CardDescription>Daily engagement across all platforms.</CardDescription>
                </CardHeader>
                <CardContent className="h-[350px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={data}>
                            <defs>
                                <linearGradient id="colorEngage" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.05)" />
                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} dy={10} />
                            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                            <Tooltip
                                contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}
                                cursor={{ stroke: '#6366f1', strokeWidth: 2 }}
                            />
                            <Area type="monotone" dataKey="engagement" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorEngage)" />
                        </AreaChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>

            <Card className="p-2 border-none shadow-premium bg-white dark:bg-zinc-900/40">
                <CardHeader>
                    <CardTitle>Platform Performance</CardTitle>
                    <CardDescription>How different channels compare this month.</CardDescription>
                </CardHeader>
                <CardContent className="h-[350px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={performanceData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.05)" />
                            <XAxis dataKey="platform" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} dy={10} />
                            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                            <Tooltip
                                contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}
                            />
                            <Bar dataKey="value" fill="#818cf8" radius={[8, 8, 0, 0]} barSize={40} />
                        </BarChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>
        </div>
    );
}
