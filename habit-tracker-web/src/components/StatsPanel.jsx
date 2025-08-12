import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { format, subDays, startOfWeek, endOfWeek } from 'date-fns';

const StatsPanel = ({ habits }) => {
    // Generate last 30 days data
    const generateChartData = () => {
        const data = [];
        const today = new Date();

        for (let i = 29; i >= 0; i--) {
            const date = subDays(today, i);
            const dateStr = format(date, 'yyyy-MM-dd');

            const completed = habits.reduce((count, habit) => {
                const dayCompletion = habit.completions?.find(c =>
                    c.date.startsWith(dateStr) && c.completed
                );
                return count + (dayCompletion ? 1 : 0);
            }, 0);

            data.push({
                date: format(date, 'MM/dd'),
                completed,
                total: habits.length,
                percentage: habits.length > 0 ? Math.round((completed / habits.length) * 100) : 0
            });
        }

        return data;
    };

    // Generate category breakdown
    const getCategoryData = () => {
        const categoryCount = {};
        habits.forEach(habit => {
            categoryCount[habit.category] = (categoryCount[habit.category] || 0) + 1;
        });

        return Object.entries(categoryCount).map(([category, count]) => ({
            category,
            count,
            percentage: Math.round((count / habits.length) * 100)
        }));
    };

    // Get streak statistics
    const getStreakStats = () => {
        const streaks = habits.map(h => h.currentStreak).filter(s => s > 0);
        const bestStreaks = habits.map(h => h.bestStreak).filter(s => s > 0);

        return {
            activeStreaks: streaks.length,
            averageStreak: streaks.length > 0 ? Math.round(streaks.reduce((a, b) => a + b, 0) / streaks.length) : 0,
            longestStreak: bestStreaks.length > 0 ? Math.max(...bestStreaks) : 0,
            totalCompletions: habits.reduce((sum, h) => sum + h.totalCompletions, 0)
        };
    };

    const chartData = generateChartData();
    const categoryData = getCategoryData();
    const streakStats = getStreakStats();

    return (
        <div className="mb-8 space-y-6">
            {/* Overview Stats */}
            <div className="bg-white rounded-lg p-6 shadow-sm border">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Overall Statistics</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center p-4 bg-blue-50 rounded-lg">
                        <div className="text-2xl font-bold text-blue-600">{streakStats.activeStreaks}</div>
                        <div className="text-sm text-gray-600">Active Streaks</div>
                    </div>
                    <div className="text-center p-4 bg-green-50 rounded-lg">
                        <div className="text-2xl font-bold text-green-600">{streakStats.averageStreak}</div>
                        <div className="text-sm text-gray-600">Avg Streak</div>
                    </div>
                    <div className="text-center p-4 bg-purple-50 rounded-lg">
                        <div className="text-2xl font-bold text-purple-600">{streakStats.longestStreak}</div>
                        <div className="text-sm text-gray-600">Longest Streak</div>
                    </div>
                    <div className="text-center p-4 bg-orange-50 rounded-lg">
                        <div className="text-2xl font-bold text-orange-600">{streakStats.totalCompletions}</div>
                        <div className="text-sm text-gray-600">Total Completions</div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* 30-Day Progress Chart */}
                <div className="bg-white rounded-lg p-6 shadow-sm border">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">30-Day Progress</h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis
                                    dataKey="date"
                                    fontSize={12}
                                    tick={{ fill: '#6b7280' }}
                                />
                                <YAxis
                                    fontSize={12}
                                    tick={{ fill: '#6b7280' }}
                                />
                                <Tooltip
                                    formatter={(value, name) => [
                                        `${value}${name === 'percentage' ? '%' : ''}`,
                                        name === 'completed' ? 'Completed' : 'Success Rate'
                                    ]}
                                    labelFormatter={(label) => `Date: ${label}`}
                                />
                                <Line
                                    type="monotone"
                                    dataKey="completed"
                                    stroke="#3b82f6"
                                    strokeWidth={2}
                                    dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
                                />
                                <Line
                                    type="monotone"
                                    dataKey="percentage"
                                    stroke="#10b981"
                                    strokeWidth={2}
                                    dot={{ fill: '#10b981', strokeWidth: 2, r: 4 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Category Breakdown */}
                <div className="bg-white rounded-lg p-6 shadow-sm border">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Habits by Category</h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={categoryData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis
                                    dataKey="category"
                                    fontSize={12}
                                    tick={{ fill: '#6b7280' }}
                                    angle={-45}
                                    textAnchor="end"
                                    height={60}
                                />
                                <YAxis
                                    fontSize={12}
                                    tick={{ fill: '#6b7280' }}
                                />
                                <Tooltip
                                    formatter={(value, name) => [
                                        value,
                                        name === 'count' ? 'Habits' : 'Percentage'
                                    ]}
                                />
                                <Bar dataKey="count" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Habits Performance Table */}
            <div className="bg-white rounded-lg p-6 shadow-sm border">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Individual Habit Performance</h3>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-gray-200">
                                <th className="text-left py-2 px-3 font-semibold text-gray-900">Habit</th>
                                <th className="text-center py-2 px-3 font-semibold text-gray-900">Current Streak</th>
                                <th className="text-center py-2 px-3 font-semibold text-gray-900">Best Streak</th>
                                <th className="text-center py-2 px-3 font-semibold text-gray-900">Total Completions</th>
                                <th className="text-center py-2 px-3 font-semibold text-gray-900">Category</th>
                            </tr>
                        </thead>
                        <tbody>
                            {habits.map((habit) => (
                                <tr key={habit.id} className="border-b border-gray-100 hover:bg-gray-50">
                                    <td className="py-3 px-3">
                                        <div className="flex items-center gap-2">
                                            <span className="text-lg">{habit.icon}</span>
                                            <span className="font-medium">{habit.name}</span>
                                        </div>
                                    </td>
                                    <td className="text-center py-3 px-3">
                                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-sm font-medium ${habit.currentStreak > 0 ? 'bg-orange-100 text-orange-800' : 'bg-gray-100 text-gray-600'
                                            }`}>
                                            🔥 {habit.currentStreak}
                                        </span>
                                    </td>
                                    <td className="text-center py-3 px-3 text-gray-700 font-medium">
                                        {habit.bestStreak}
                                    </td>
                                    <td className="text-center py-3 px-3 text-gray-700 font-medium">
                                        {habit.totalCompletions}
                                    </td>
                                    <td className="text-center py-3 px-3">
                                        <span className="inline-block px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                            {habit.category}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default StatsPanel;