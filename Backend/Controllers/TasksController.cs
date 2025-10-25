using System.Security.Claims;
using Backend.Data;
using Backend.DTOs.Tasks;
using Backend.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Backend.Controllers
{
    [ApiController]
    [Authorize]
    public class TasksController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public TasksController(ApplicationDbContext context)
        {
            _context = context;
        }

        private int GetUserId()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            return int.Parse(userIdClaim ?? "0");
        }

        private async Task<bool> UserOwnsProject(int projectId)
        {
            var userId = GetUserId();
            return await _context.Projects.AnyAsync(p => p.Id == projectId && p.UserId == userId);
        }

        /// <summary>
        /// GET: api/projects/{projectId}/tasks
        /// Get all tasks for a project
        /// </summary>
        [HttpGet("api/projects/{projectId}/tasks")]
        public async Task<ActionResult<IEnumerable<TaskDto>>> GetTasks(int projectId)
        {
            if (!await UserOwnsProject(projectId))
            {
                return NotFound(new { message = "Project not found" });
            }

            var tasks = await _context.Tasks
                .Where(t => t.ProjectId == projectId)
                .OrderBy(t => t.IsCompleted)
                .ThenBy(t => t.DueDate)
                .Select(t => new TaskDto
                {
                    Id = t.Id,
                    Title = t.Title,
                    DueDate = t.DueDate,
                    IsCompleted = t.IsCompleted,
                    CreatedAt = t.CreatedAt,
                    ProjectId = t.ProjectId
                })
                .ToListAsync();

            return Ok(tasks);
        }

        /// <summary>
        /// POST: api/projects/{projectId}/tasks
        /// Create a new task
        /// </summary>
        [HttpPost("api/projects/{projectId}/tasks")]
        public async Task<ActionResult<TaskDto>> CreateTask(int projectId, [FromBody] CreateTaskDto dto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            if (!await UserOwnsProject(projectId))
            {
                return NotFound(new { message = "Project not found" });
            }

            var task = new ProjectTask
            {
                Title = dto.Title,
                DueDate = dto.DueDate,
                ProjectId = projectId
            };

            _context.Tasks.Add(task);
            await _context.SaveChangesAsync();

            var taskDto = new TaskDto
            {
                Id = task.Id,
                Title = task.Title,
                DueDate = task.DueDate,
                IsCompleted = task.IsCompleted,
                CreatedAt = task.CreatedAt,
                ProjectId = task.ProjectId
            };

            return CreatedAtAction(nameof(GetTasks), new { projectId }, taskDto);
        }

        /// <summary>
        /// PUT: api/tasks/{id}
        /// Update a task
        /// </summary>
        [HttpPut("api/tasks/{id}")]
        public async Task<ActionResult<TaskDto>> UpdateTask(int id, [FromBody] UpdateTaskDto dto)
        {
            var task = await _context.Tasks
                .Include(t => t.Project)
                .FirstOrDefaultAsync(t => t.Id == id);

            if (task == null)
            {
                return NotFound(new { message = "Task not found" });
            }

            if (!await UserOwnsProject(task.ProjectId))
            {
                return NotFound(new { message = "Task not found" });
            }

            if (!string.IsNullOrWhiteSpace(dto.Title))
            {
                task.Title = dto.Title;
            }

            if (dto.DueDate.HasValue)
            {
                task.DueDate = dto.DueDate;
            }

            if (dto.IsCompleted.HasValue)
            {
                task.IsCompleted = dto.IsCompleted.Value;
            }

            await _context.SaveChangesAsync();

            var taskDto = new TaskDto
            {
                Id = task.Id,
                Title = task.Title,
                DueDate = task.DueDate,
                IsCompleted = task.IsCompleted,
                CreatedAt = task.CreatedAt,
                ProjectId = task.ProjectId
            };

            return Ok(taskDto);
        }

        /// <summary>
        /// DELETE: api/tasks/{id}
        /// Delete a task
        /// </summary>
        [HttpDelete("api/tasks/{id}")]
        public async Task<ActionResult> DeleteTask(int id)
        {
            var task = await _context.Tasks
                .Include(t => t.Project)
                .FirstOrDefaultAsync(t => t.Id == id);

            if (task == null)
            {
                return NotFound(new { message = "Task not found" });
            }

            if (!await UserOwnsProject(task.ProjectId))
            {
                return NotFound(new { message = "Task not found" });
            }

            _context.Tasks.Remove(task);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Task deleted successfully" });
        }
    }
}