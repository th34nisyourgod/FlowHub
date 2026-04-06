import React, { useState } from 'react';
import { FaTag, FaPlus, FaTimes } from 'react-icons/fa';

const TaskCategories = ({ categories, onAddCategory, onRemoveCategory, onAssignCategory }) => {
  const [newCategory, setNewCategory] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  const predefinedColors = [
    'bg-red-500', 'bg-blue-500', 'bg-green-500', 'bg-yellow-500',
    'bg-purple-500', 'bg-pink-500', 'bg-indigo-500', 'bg-gray-500'
  ];

  const handleAddCategory = () => {
    if (newCategory.trim()) {
      const color = predefinedColors[categories.length % predefinedColors.length];
      onAddCategory({
        name: newCategory.trim(),
        color,
        id: Date.now()
      });
      setNewCategory('');
      setShowAddForm(false);
    }
  };

  return (
    <div className="mb-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-secondary-900 dark:text-white">
          Categories
        </h3>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="btn-primary text-sm px-3 py-1"
        >
          <FaPlus className="mr-1" />
          Add Category
        </button>
      </div>

      {/* Add Category Form */}
      {showAddForm && (
        <div className="mb-4 p-4 bg-secondary-50 dark:bg-secondary-800 rounded-lg">
          <div className="flex gap-2">
            <input
              type="text"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder="Category name"
              className="input flex-1"
              onKeyPress={(e) => e.key === 'Enter' && handleAddCategory()}
            />
            <button
              onClick={handleAddCategory}
              className="btn-primary"
            >
              Add
            </button>
            <button
              onClick={() => setShowAddForm(false)}
              className="btn-ghost"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Categories List */}
      <div className="flex flex-wrap gap-2">
        {categories.map((category) => (
          <div
            key={category.id}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm text-white"
            style={{ backgroundColor: category.color }}
          >
            <FaTag className="w-3 h-3" />
            <span>{category.name}</span>
            <button
              onClick={() => onRemoveCategory(category.id)}
              className="ml-1 hover:opacity-70 transition-opacity"
              aria-label="Remove category"
            >
              <FaTimes className="w-3 h-3" />
            </button>
          </div>
        ))}
      </div>

      {/* No Categories */}
      {categories.length === 0 && (
        <div className="text-center py-8 text-secondary-500 dark:text-secondary-400">
          <FaTag className="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p>No categories yet. Create your first category to organize tasks!</p>
        </div>
      )}
    </div>
  );
};

export default TaskCategories;
