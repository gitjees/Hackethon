import React, { useState } from 'react';
import { CheckCircle2, Circle, Flame, Edit3, Trash2, Calendar } from 'lucide-react';
import { habitAPI } from '../services/api';

const HabitCard = ({ habit, onUpdate, onDelete }) => {
    const [isToggling, setIsToggling] = useState(false);

    const toggleCompletion = async () => {
        if (isToggling) return;

        try {
            setIsToggling(true);
            await habitAPI.toggleCompletion(habit.id, new Date());
            onUpdate();
        } catch (error) {
            console.error('Error toggling completion:', error);
        } finally {
            setIsToggling(false);
        }
    };

    const handleDelete = async () => {
        if (window.confirm(`Are you sure you want to delete "${habit.name}"?`)) {
            await onDelete(habit.id);
        }
    };

    const getColorClasses = (color) => {
        const colorMap = {
            red: 'border-red-500 bg-red-50',
            blue: 'border-blue-500 bg-blue-50',
            green: 'border-green-500 bg-green-50',
            yellow: 'border-yellow-500 bg-yellow-50',
            purple: 'border-purple-500 bg-purple-50',
            pink: 'border-pink-500 bg-pink-50',
            indigo: 'border-indigo-500 bg-indigo-50',
            orange: 'border-orange-500 bg-orange-50',
        };
        return colorMap[color] || 'border-blue-500 bg-blue-50';
    };

    const getDifficultyColor = (difficulty) => {
        const difficultyMap = {
            easy: 'bg-green-100 text-green-800',
            medium: 'bg-yellow-100 text-yellow-800',
            hard: 'bg-red-100 text-red-800'
        };
        return difficultyMap[difficulty] || 'bg-gray-100 text-gray-800';
    };

    const getStreakColor = (streak) => {
        if (streak >= 30) return 'text-purple-600';
        if (streak >= 14) return 'text-orange-600';
        if (streak >= 7) return 'text-yellow-600';
        return 'text-gray-600';
    };

    return (
        <div className={`habit-card-hover bg-white rounded-xl shadow-md border-l-4 ${getColorClasses(habit.color)} transition-all duration-200`}>
            <div className="p-6">
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3 flex-1">
                        <span className="text-3xl">{habit.icon}</span>
                        <div className="flex-1">
                            <h3 className="font-semibold text-gray-900 text-lg">{habit.name}</h3>
                            {habit.description && (
                                <p className="text-gray-600 text-sm mt-1">{habit.description}</p>
                            )}
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-1">
                        <button
                            onClick={handleDelete}
                            className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors"
                            title="Delete habit"
                        >
                            <Trash2 size={16} />
                        </button>
                    </div>
                </div>

                {/* Completion Button */}
                <div className="flex items-center justify-between mb-4">
                    <button
                        onClick={toggleCompletion}
                        disabled={isToggling}
                        className={`completion-button flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all duration-200 ${habit.completedToday
                                ? 'bg-green-100 text-green-700 hover:bg-green-200'
                                : 'bg-gray-100 text-gray-600 hover:bg-green-100 hover:text-green-700'
                            } ${isToggling ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                        {isToggling ? (
                            <div className="animate-spin rounded-full h-5 w-5 border-2 border-gray-300 border-t-gray-600"></div>
                        ) : (
                            <>
                                {habit.completedToday ? (
                                    <CheckCircle2 size={20} className="text-green-600" />
                                ) : (
                                    <Circle size={20} />
                                )}
                                {habit.completedToday ? 'Completed' : 'Mark Complete'}
                            </>
                        )}
                    </button>

                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(habit.difficulty)}`}>
                        {habit.difficulty}
                    </span>
                </div>

                {/* Stats Row */}
                <div className="grid grid-cols-3 gap-4 mb-4">
                    <div className="text-center">
                        <div className="flex items-center justify-center gap-1 mb-1">
                            <Flame className={`${getStreakColor(habit.currentStreak)}`} size={16} />
                            <span className={`font-bold ${getStreakColor(habit.currentStreak)}`}>
                                {habit.currentStreak}
                            </span>
                        </div>
                        <p className="text-xs text-gray-500">Current</p>
                    </div>

                    <div className="text-center">
                        <div className="flex items-center justify-center gap-1 mb-1">
                            <span className="font-bold text-gray-700">{habit.bestStreak}</span>
                        </div>
                        <p className="text-xs text-gray-500">Best</p>
                    </div>

                    <div className="text-center">
                        <div className="flex items-center justify-center gap-1 mb-1">
                            <span className="font-bold text-gray-700">{habit.totalCompletions}</span>
                        </div>
                        <p className="text-xs text-gray-500">Total</p>
                    </div>
                </div>

                {/* Category and Frequency */}
                <div className="flex items-center justify-between text-sm text-gray-500">
                    <span className="flex items-center gap-1">
                        <Calendar size={14} />
                        {habit.category}
                    </span>
                    <span className="capitalize">{habit.frequency}</span>
                </div>

                {/* Progress Bar */}
                <div className="mt-4">
                    <div className="flex justify-between text-xs text-gray-600 mb-1">
                        <span>Weekly Progress</span>
                        <span>
                            {habit.completions?.filter(c => {
                                const completionDate = new Date(c.date);
                                const weekAgo = new Date();
                                weekAgo.setDate(weekAgo.getDate() - 7);
                                return completionDate >= weekAgo && c.completed;
                            }).length || 0}/7
                        </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                            className={`h-2 rounded-full transition-all duration-300 ${habit.completedToday ? 'bg-green-500' : 'bg-blue-500'
                                }`}
                            style={{
                                width: `${Math.min(100, ((habit.completions?.filter(c => {
                                    const completionDate = new Date(c.date);
                                    const weekAgo = new Date();
                                    weekAgo.setDate(weekAgo.getDate() - 7);
                                    return completionDate >= weekAgo && c.completed;
                                }).length || 0) / 7) * 100)}%`
                            }}
                        ></div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HabitCard;