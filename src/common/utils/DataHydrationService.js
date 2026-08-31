/**
 * Service to hydrate the application with initial sample data
 * Uses dynamic import to avoid bundling the JSON when hydration is disabled
 */
export const DataHydrationService = {
  /**
   * Load sample task lists into the application (async)
   * @returns {Promise<Array>} Array of sample task lists
   */
  getInitialTaskLists: async () => {
    if (!DataHydrationService.shouldHydrate()) return [];
    const module = await import('../../data/initialData.json');
    return module.default?.taskLists || module.taskLists || [];
  },

  /**
   * Load sample tags into the application (async)
   * @returns {Promise<Array>} Array of sample tags
   */
  getInitialTags: async () => {
    if (!DataHydrationService.shouldHydrate()) return [];
    const module = await import('../../data/initialData.json');
    return module.default?.tags || module.tags || [];
  },

  /**
   * Load sample tasks into the application (async)
   * @returns {Promise<Array>} Array of sample tasks
   */
  getInitialTasks: async () => {
    if (!DataHydrationService.shouldHydrate()) return [];
    const module = await import('../../data/initialData.json');
    return module.default?.tasks || module.tasks || [];
  },

  /**
   * Check if the application should be hydrated with sample data
   * This can be expanded to check localStorage or other conditions
   * @returns {boolean}
   */
  shouldHydrate: () => {
    return import.meta.env.VITE_ENABLE_DATA_HYDRATION === 'true';
  }
};