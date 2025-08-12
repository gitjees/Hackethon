import React, { useState } from 'react';
import { X } from 'lucide-react';
import { habitAPI } from '../services/api';

const AddHabitModal = ({ onClose, onSave }) => {
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        category: 'Personal',
        icon: '📝',
        color: 'blue',
        frequency: 'daily',
        difficulty: 'medium'
    });
    const [isLoading, setIsLoading] = useState(false);

    const categories = [
        'Health', 'Fitness', 'Personal', 'Work', 'Learning',
        'Social', 'Finance', 'Creative', 'Productivity'
    ];

    const colors = [
        { name: 'Blue', value: 'blue' },
        { name: 'Green', value: 'green' },
        { name: 'Red', value: 'red' },
        { name: 'Purple', value: 'purple' },
        { name: 'Orange', value: 'orange' },
        { name: 'Pink', value: 'pink' },
        { name: 'Indigo', value: 'indigo' },
        { name: 'Yellow', value: 'yellow' }
    ];

    const icons = [
        '📝', '💧', '🏃', '📚', '🧘', '💪', '🎯', '📱',
        '🌱', '☕', '🎨', '💰', '🎵', '🍎', '🚀', '⭐'
    ];

    const difficulties = [
        { value: 'easy', label: 'Easy', color: 'green' },
        { value: 'medium', label: 'Medium', color: 'yellow' },
        { value: 'hard', label: 'Hard', color: 'red' }
    ];

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.name.trim()) return;

        try {
            setIsLoading(true);
            await habitAPI.createHabit(formData);
            onSave();
            onClose();
        } catch (error) {
            console.error('Error creating habit:', error);
            alert('Failed to create habit. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const getColorClasses = (color, isSelected = false) => {
        const colorMap = {
            blue: isSelected ? 'bg-blue-500 border-blue-500' : 'bg-blue-100 border-blue-300 hover:bg-blue-200',
            green: isSelected ? 'bg-green-500 border-green-500' : 'bg-green-100 border-green-300 hover:bg-green-200',
            red: isSelected ? 'bg-red-500 border-red-500' : 'bg-red-100 border-red-300 hover:bg-red-200',
            purple: isSelected ? 'bg-purple-500 border-purple-500' : 'bg-purple-100 border-purple-300 hover:bg-purple-200',
            orange: isSelected ? 'bg-orange-500 border-orange-500' : 'bg-orange-100 border-orange-300 hover:bg-orange-200',
            pink: isSelected ? 'bg-pink-500 border-pink-500' : 'bg-pink-100 border-pink-300 hover:bg-pink-200',
            indigo: isSelected ? 'bg-indigo-500 border-indigo-500' : 'bg-indigo-100 border-indigo-300 hover:bg-indigo-200',
            yellow: isSelected ? 'bg-yellow-500 border-yellow-500' : 'bg-yellow-100 border-yellow-300 hover:bg-yellow-200'
        };
        return colorMap[color] || colorMap.blue;
    };

    return (
        <div className="fixed inset-0 modal-backdrop flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b">
                    <h2 className="text-2xl font-bold text-gray-900">Create New Habit</h2>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    {/* Basic Info */}
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Habit Name *
                            </label>
                            <input
                                type="text"
                                value={formData.name}
                                onChange={(e) => handleChange('name', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="e.g., Drink 8 glasses of water"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Description
                            </label>
                            <textarea
                                value={formData.description}
                                onChange={(e) => handleChange('description', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                rows="3"
                                placeholder="Optional: Add more details about this habit"
                            />
                        </div>
                    </div>

                    {/* Icon Selection */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Choose an Icon
                        </label>
                        <div className="grid grid-cols-8 gap-2">
                            {icons.map((icon) => (
                                <button
                                    key={icon}
                                    type="button"
                                    onClick={() => handleChange('icon', icon)}
                                    className={`p-3 text-2xl rounded-lg border-2 transition-all ${formData.icon === icon
                                            ? 'border-blue-500 bg-blue-50'
                                            : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                                        }`}
                                >
                                    {icon}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Color Selection */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Choose a Color
                        </label>
                        <div className="flex flex-wrap gap-2">
                            {colors.map((color) => (
                                <button
                                    key={color.value}
                                    type="button"
                                    onClick={() => handleChange('color', color.value)}
                                    className={`w-10 h-10 rounded-full border-2 transition-all ${getColorClasses(color.value, formData.color === color.value)
                                        }`}
                                    title={color.name}
                                />
                            ))}
                        </div>
                    </div>

                    {/* Category Selection */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Category
                        </label>
                        <select
                            value={formData.category}
                            onChange={(e) => handleChange('category', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                            {categories.map((category) => (
                                <option key={category} value={category}>
                                    {category}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Frequency Selection */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Frequency
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                            {['daily', 'weekly', 'custom'].map((freq) => (
                                <button
                                    key={freq}
                                    type="button"
                                    onClick={() => handleChange('frequency', freq)}
                                    className={`p-3 rounded-lg border-2 transition-all capitalize ${formData.frequency === freq
                                            ? 'border-blue-500 bg-blue-50 text-blue-700'
                                            : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                                        }`}
                                >
                                    {freq}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Difficulty Selection */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Difficulty
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                            {difficulties.map((diff) => (
                                <button
                                    key={diff.value}
                                    type="button"
                                    onClick={() => handleChange('difficulty', diff.value)}
                                    className={`p-3 rounded-lg border-2 transition-all ${formData.difficulty === diff.value
                                            ? `border-${diff.color}-500 bg-${diff.color}-50 text-${diff.color}-700`
                                            : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                                        }`}
                                >
                                    <div className="font-medium">{diff.label}</div>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-3 pt-4 border-t">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isLoading || !formData.name.trim()}
                            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            {isLoading ? 'Creating...' : 'Create Habit'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddHabitModal;