using Backend.Data;
using Backend.DTOs.Projects;
using Microsoft.EntityFrameworkCore;

namespace Backend.Services
{
    public interface ISchedulerService
    {
        Task<ScheduleResponseDto> ScheduleProjectTasks(int projectId, ScheduleRequestDto request, int userId);
    }

    public class SchedulerService : ISchedulerService
    {
        private readonly ApplicationDbContext _context;

        public SchedulerService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<ScheduleResponseDto> ScheduleProjectTasks(int projectId, ScheduleRequestDto request, int userId)
        {
            // Verify project belongs to user
            var project = await _context.Projects
                .Include(p => p.Tasks)
                .FirstOrDefaultAsync(p => p.Id == projectId && p.UserId == userId);

            if (project == null)
            {
                return new ScheduleResponseDto
                {
                    Message = "Project not found or access denied"
                };
            }

            // Get incomplete tasks
            var incompleteTasks = project.Tasks
                .Where(t => !t.IsCompleted)
                .OrderBy(t => t.DueDate ?? DateTime.MaxValue)
                .ToList();

            if (!incompleteTasks.Any())
            {
                return new ScheduleResponseDto
                {
                    ScheduledTasks = new List<ScheduledTaskDto>(),
                    Message = "No incomplete tasks to schedule"
                };
            }

            var scheduledTasks = new List<ScheduledTaskDto>();
            var currentDate = request.StartDate;
            int taskIndex = 0;

            // Simple scheduling algorithm
            while (taskIndex < incompleteTasks.Count && currentDate <= request.EndDate)
            {
                // Check if current day is a working day
                var dayName = currentDate.DayOfWeek.ToString();
                if (request.WorkingDays.Contains(dayName))
                {
                    var task = incompleteTasks[taskIndex];
                    
                    // Estimate hours per task based on remaining tasks
                    int remainingTasks = incompleteTasks.Count - taskIndex;
                    int estimatedHours = Math.Min(request.DailyWorkHours, request.DailyWorkHours / Math.Max(1, remainingTasks));
                    
                    // Assign task to this day
                    scheduledTasks.Add(new ScheduledTaskDto
                    {
                        TaskId = task.Id,
                        Title = task.Title,
                        ScheduledDate = currentDate,
                        EstimatedHours = estimatedHours
                    });

                    // Update task due date in database
                    task.DueDate = currentDate;
                    
                    taskIndex++;
                }

                currentDate = currentDate.AddDays(1);
            }

            // Save changes to database
            await _context.SaveChangesAsync();

            return new ScheduleResponseDto
            {
                ScheduledTasks = scheduledTasks,
                Message = $"Successfully scheduled {scheduledTasks.Count} tasks"
            };
        }
    }
}