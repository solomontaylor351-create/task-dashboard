import React, { createContext, useState, useContext, useEffect, useMemo, useCallback } from 'react';
import { DataHydrationService } from '../common/utils/DataHydrationService';

// Create the task context
const TaskContext = createContext();

// Custom hook for using task context
export const useTaskContext = () => useContext(TaskContext);

// Task provider component
export const TaskProvider = ({ children }) => {
  const [tasks, setTasks] = useState([]);

  // Hydrate data asynchronously if enabled to avoid bundling large JSON into main bundle
  useEffect(() => {
    let mounted = true;
    if (DataHydrationService.shouldHydrate()) {
      DataHydrationService.getInitialTasks().then(initial => {
        if (mounted && initial && initial.length > 0) setTasks(initial);
      }).catch(() => {});
    }
    return () => { mounted = false; };
  }, []);

  // Derive stats from tasks without extra state to avoid an extra render
  const stats = useMemo(() => {
    const completed = tasks.filter(task => task.isCompleted).length;
    return {
      total: tasks.length,
      completed,
      remaining: tasks.length - completed
    };
  }, [tasks]);

  const addTask = useCallback((task) => {
    const id = Math.floor(Math.random() * 10000) + 1;
    const newTask = { id, ...task };
    setTasks(prev => [...prev, newTask]);
    return newTask;
  }, []);

  const toggleTask = useCallback((id) => {
    setTasks(prev => prev.map((task) =>
      task.id === id ? { ...task, isCompleted: !task.isCompleted } : task
    ));
  }, []);

  const deleteTask = useCallback((id) => {
    setTasks(prev => prev.filter((task) => task.id !== id));
  }, []);

  const completeAllTasks = useCallback((taskIds = null) => {
    setTasks(prev => {
      if (taskIds) {
        return prev.map(task => taskIds.includes(task.id) ? { ...task, isCompleted: true } : task);
      }
      return prev.map(task => ({ ...task, isCompleted: true }));
    });
  }, []);

  const deleteCompletedTasks = useCallback((taskIds = null) => {
    setTasks(prev => {
      if (taskIds && taskIds.length > 0) {
        return prev.filter(task => !taskIds.includes(task.id));
      }
      return prev.filter(task => !task.isCompleted);
    });
  }, []);

  // Tag-related task operations
  const updateTasksWithEditedTag = useCallback((oldTag, newTag) => {
    setTasks(prev => prev.map(task => {
      if (task.tags && task.tags.includes(oldTag)) {
        const updatedTags = task.tags.map(tag => tag === oldTag ? newTag : tag);
        return { ...task, tags: updatedTags };
      }
      return task;
    }));
  }, []);

  const updateTasksWithDeletedTag = useCallback((tagToDelete) => {
    setTasks(prev => prev.map(task => {
      if (task.tags && task.tags.includes(tagToDelete)) {
        const updatedTags = task.tags.filter(tag => tag !== tagToDelete);
        return { ...task, tags: updatedTags };
      }
      return task;
    }));
  }, []);

  const value = useMemo(() => ({
    tasks,
    stats,
    addTask,
    toggleTask,
    deleteTask,
    completeAllTasks,
    deleteCompletedTasks,
    updateTasksWithEditedTag,
    updateTasksWithDeletedTag
  }), [tasks, stats, addTask, toggleTask, deleteTask, completeAllTasks, deleteCompletedTasks, updateTasksWithEditedTag, updateTasksWithDeletedTag]);

  return (
    <TaskContext.Provider value={value}>
      {children}
    </TaskContext.Provider>
  );
};