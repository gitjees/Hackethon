import React, { useState, useEffect } from 'react';
import { Plus, Calendar, BarChart3, Target } from 'lucide-react';
import { habitAPI } from '../services/api';
import HabitCard from './HabitCard';
import AddHabitModal from './AddHabitModal';
import StatsPanel from './StatsPanel';

const Dashboard = () => {
    const [habits, setHabits] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showStats, setShowStats] = useState(false);

    useEffect(() => {
        fetchHabits();
    }, []);

    const fetchHabits = async () => {
        try {
            setLoading(true);
            const data = await habitAPI.getHabits();
            setHabits(data);
            setError(null);
        } catch (err) {
            setError('Failed to load habits. Please make sure the API is running.');
            console.error('Error fetching habits:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleHabitUpdate = () => {
        fetchHabits();
    };

    const handleDeleteHabit = async (habitId) => {
        try {
            await habitAPI.deleteHabit(habitId);
            await fetchHabits();
        } catch (err) {
            console.error('Error deleting habit:', err);
        }
    };

    const getTodayStats = () => {
        const totalHabits = habits.length;
        const completedToday = habits.filter(h => h.completedToday).length;
        const completionRate = totalHabits > 0 ? Math.round((completedToday / totalHabits) * 100) : 0;
        const totalStreak = habits.reduce((sum, h) => sum + h.currentStreak, 0);

        return { totalHabits, completedToday, completionRate, totalStreak };
    };

    const stats = getTodayStats();

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading your habits...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 py-6">
                {/* Header */}
                <header className="mb-8">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-4xl font-bold text-gray-900 mb-2">Habit Tracker</h1>
                            <p className="text-gray-600">Build better habits, one day at a time</p>
                        </div>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowStats(!showStats)}
                                className="flex items-center gap-2 bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors"
                            >
                                <BarChart3 size={20} />
                                Stats
                            </button>
                            <button
                                onClick={() => setShowAddModal(true)}
                                className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors shadow-md"
                            >
                                <Plus size={20} />
                                Add Habit
                            </button>
                        </div>
                    </div>
                </header>

                {/* Today's Stats */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                    <div className="bg-white rounded-lg p-6 shadow-sm border">
                        <div className="flex items-center gap-3">
                            <div className="bg-blue-100 p-2 rounded-lg">
                                <Target className="text-blue-600" size={24} />
                            </div>
                            <div>
                                <p className="text-gray-600 text-sm">Total Habits</p>
                                <p className="text-2xl font-bold text-gray-900">{stats.totalHabits}</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg p-6 shadow-sm border">
                        <div className="flex items-center gap-3">
                            <div className="bg-green-100 p-2 rounded-lg">
                                <Calendar className="text-green-600" size={24} />
                            </div>
                            <div>
                                <p className="text-gray-600 text-sm">Completed Today</p>
                                <p className="text-2xl font-bold text-gray-900">{stats.completedToday}</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg p-6 shadow-sm border">
                        <div className="flex items-center gap-3">
                            <div className="bg-purple-100 p-2 rounded-lg">
                                <BarChart3 className="text-purple-600" size={24} />
                            </div>
                            <div>
                                <p className="text-gray-600 text-sm">Completion Rate</p>
                                <p className="text-2xl font-bold text-gray-900">{stats.completionRate}%</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg p-6 shadow-sm border">
                        <div className="flex items-center gap-3">
                            <div className="bg-orange-100 p-2 rounded-lg">
                                <span className="text-orange-600 text-xl">fire</span>
                            </div>
                            <div>
                                <p className="text-gray-600 text-sm">Total Streaks</p>
                                <p className="text-2xl font-bold text-gray-900">{stats.totalStreak}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="mb-6 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg">
                        {error}
                        <button
                            onClick={fetchHabits}
                            className="ml-4 underline hover:no-underline"
                        >
                            Retry
                        </button>
                    </div>
                )}

                {/* Stats Panel */}
                {showStats && <StatsPanel habits={habits} />}

                {/* Habits Grid */}
                <div className="space-y-6">
                    <h2 className="text-2xl font-semibold text-gray-900">Your Habits</h2>

                    {habits.length === 0 ? (
                        <div className="text-center py-12">
                            <div className="text-6xl mb-4">Target</div>
                            <h3 className="text-xl font-semibold text-gray-900 mb-2">No habits yet</h3>
                            <p className="text-gray-600 mb-6">Start building better habits today!</p>
                            <button
                                onClick={() => setShowAddModal(true)}
                                className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
                            >
                                Create Your First Habit
                            </button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {habits.map(habit => (
                                <HabitCard
                                    key={habit.id}
                                    habit={habit}
                                    onUpdate={handleHabitUpdate}
                                    onDelete={handleDeleteHabit}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Add Habit Modal */}
            {showAddModal && (
                <AddHabitModal
                    onClose={() => setShowAddModal(false)}
                    onSave={handleHabitUpdate}
                />
            )}
        </div>
    );
};

export default Dashboard;