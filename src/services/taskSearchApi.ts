import { ProjectTemplate, ProjectTemplateTask } from '../types/workflow';

/**
 * Simulates an async backend search endpoint (e.g. GET /api/project-templates/:id/tasks?q=...)
 * for selecting dynamic mandatory tasks on a workflow state.
 */
export async function searchTemplateTasksApi(
  template: ProjectTemplate,
  query: string,
  excludeIds: string[] = []
): Promise<ProjectTemplateTask[]> {
  // Simulate realistic API latency (180–280ms)
  const delay = 180 + Math.floor(Math.random() * 100);
  await new Promise((resolve) => setTimeout(resolve, delay));

  const q = query.trim().toLowerCase();
  const excluded = new Set(excludeIds);

  return template.tasks.filter((task) => {
    if (excluded.has(task.id)) return false;
    if (!q) return true;
    return (
      task.title.toLowerCase().includes(q) ||
      (task.phase && task.phase.toLowerCase().includes(q))
    );
  });
}
