// using System.Security.Claims;
// using Backend.Data;
// using Backend.DTOs.Projects;
// using Backend.Models;
// using Microsoft.AspNetCore.Authorization;
// using Microsoft.AspNetCore.Mvc;
// using Microsoft.EntityFrameworkCore;

// namespace Backend.Controllers
// {
//     [ApiController]
//     [Route("api/[controller]")]
//     [Authorize]
//     public class ProjectsController : ControllerBase
//     {
//         private readonly ApplicationDbContext _context;

//         public ProjectsController(ApplicationDbContext context)
//         {
//             _context = context;
//         }

//         private int GetUserId()
//         {
//             var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
//             return int.Parse(userIdClaim ?? "0");
//         }

//         /// <summary>
//         /// GET: api/projects
//         /// Get all projects for current user
//         /// </summary>
//         [HttpGet]
//         public async Task<ActionResult<IEnumerable<ProjectDto>>> GetProjects()
//         {
//             var userId = GetUserId();

//             var projects = await _context.Projects
//                 .Where(p => p.UserId == userId)
//                 .Include(p => p.Tasks)
//                 .OrderByDescending(p => p.CreatedAt)
//                 .Select(p => new ProjectDto
//                 {
//                     Id = p.Id,
//                     Title = p.Title,
//                     Description = p.Description,
//                     CreatedAt = p.CreatedAt,
//                     TaskCount = p.Tasks.Count,
//                     CompletedTaskCount = p.Tasks.Count(t => t.IsCompleted)
//                 })
//                 .ToListAsync();

//             return Ok(projects);
//         }

//         /// <summary>
//         /// GET: api/projects/{id}
//         /// Get single project by ID
//         /// </summary>
//         [HttpGet("{id}")]
//         public async Task<ActionResult<ProjectDto>> GetProject(int id)
//         {
//             var userId = GetUserId();

//             var project = await _context.Projects
//                 .Where(p => p.Id == id && p.UserId == userId)
//                 .Include(p => p.Tasks)
//                 .Select(p => new ProjectDto
//                 {
//                     Id = p.Id,
//                     Title = p.Title,
//                     Description = p.Description,
//                     CreatedAt = p.CreatedAt,
//                     TaskCount = p.Tasks.Count,
//                     CompletedTaskCount = p.Tasks.Count(t => t.IsCompleted)
//                 })
//                 .FirstOrDefaultAsync();

//             if (project == null)
//             {
//                 return NotFound(new { message = "Project not found" });
//             }

//             return Ok(project);
//         }

//         /// <summary>
//         /// POST: api/projects
//         /// Create a new project
//         /// </summary>
//         [HttpPost]
//         public async Task<ActionResult<ProjectDto>> CreateProject([FromBody] CreateProjectDto dto)
//         {
//             if (!ModelState.IsValid)
//             {
//                 return BadRequest(ModelState);
//             }

//             var userId = GetUserId();

//             var project = new Project
//             {
//                 Title = dto.Title,
//                 Description = dto.Description,
//                 UserId = userId
//             };

//             _context.Projects.Add(project);
//             await _context.SaveChangesAsync();

//             var projectDto = new ProjectDto
//             {
//                 Id = project.Id,
//                 Title = project.Title,
//                 Description = project.Description,
//                 CreatedAt = project.CreatedAt,
//                 TaskCount = 0,
//                 CompletedTaskCount = 0
//             };

//             return CreatedAtAction(nameof(GetProject), new { id = project.Id }, projectDto);
//         }

//         /// <summary>
//         /// DELETE: api/projects/{id}
//         /// Delete a project
//         /// </summary>
//         [HttpDelete("{id}")]
//         public async Task<ActionResult> DeleteProject(int id)
//         {
//             var userId = GetUserId();

//             var project = await _context.Projects
//                 .FirstOrDefaultAsync(p => p.Id == id && p.UserId == userId);

//             if (project == null)
//             {
//                 return NotFound(new { message = "Project not found" });
//             }

//             _context.Projects.Remove(project);
//             await _context.SaveChangesAsync();

//             return Ok(new { message = "Project deleted successfully" });
//         }
//     }
// }


using System.Security.Claims;
using Backend.Data;
using Backend.DTOs.Projects;
using Backend.Models;
using Backend.Services;  // ADD THIS LINE
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class ProjectsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly ISchedulerService _schedulerService;  // ADD THIS LINE

        // UPDATED CONSTRUCTOR
        public ProjectsController(ApplicationDbContext context, ISchedulerService schedulerService)
        {
            _context = context;
            _schedulerService = schedulerService;  // ADD THIS LINE
        }

        private int GetUserId()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            return int.Parse(userIdClaim ?? "0");
        }

        /// <summary>
        /// GET: api/projects
        /// Get all projects for current user
        /// </summary>
        [HttpGet]
        public async Task<ActionResult<IEnumerable<ProjectDto>>> GetProjects()
        {
            var userId = GetUserId();

            var projects = await _context.Projects
                .Where(p => p.UserId == userId)
                .Include(p => p.Tasks)
                .OrderByDescending(p => p.CreatedAt)
                .Select(p => new ProjectDto
                {
                    Id = p.Id,
                    Title = p.Title,
                    Description = p.Description,
                    CreatedAt = p.CreatedAt,
                    TaskCount = p.Tasks.Count,
                    CompletedTaskCount = p.Tasks.Count(t => t.IsCompleted)
                })
                .ToListAsync();

            return Ok(projects);
        }

        /// <summary>
        /// GET: api/projects/{id}
        /// Get single project by ID
        /// </summary>
        [HttpGet("{id}")]
        public async Task<ActionResult<ProjectDto>> GetProject(int id)
        {
            var userId = GetUserId();

            var project = await _context.Projects
                .Where(p => p.Id == id && p.UserId == userId)
                .Include(p => p.Tasks)
                .Select(p => new ProjectDto
                {
                    Id = p.Id,
                    Title = p.Title,
                    Description = p.Description,
                    CreatedAt = p.CreatedAt,
                    TaskCount = p.Tasks.Count,
                    CompletedTaskCount = p.Tasks.Count(t => t.IsCompleted)
                })
                .FirstOrDefaultAsync();

            if (project == null)
            {
                return NotFound(new { message = "Project not found" });
            }

            return Ok(project);
        }

        /// <summary>
        /// POST: api/projects
        /// Create a new project
        /// </summary>
        [HttpPost]
        public async Task<ActionResult<ProjectDto>> CreateProject([FromBody] CreateProjectDto dto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var userId = GetUserId();

            var project = new Project
            {
                Title = dto.Title,
                Description = dto.Description,
                UserId = userId
            };

            _context.Projects.Add(project);
            await _context.SaveChangesAsync();

            var projectDto = new ProjectDto
            {
                Id = project.Id,
                Title = project.Title,
                Description = project.Description,
                CreatedAt = project.CreatedAt,
                TaskCount = 0,
                CompletedTaskCount = 0
            };

            return CreatedAtAction(nameof(GetProject), new { id = project.Id }, projectDto);
        }

        /// <summary>
        /// DELETE: api/projects/{id}
        /// Delete a project
        /// </summary>
        [HttpDelete("{id}")]
        public async Task<ActionResult> DeleteProject(int id)
        {
            var userId = GetUserId();

            var project = await _context.Projects
                .FirstOrDefaultAsync(p => p.Id == id && p.UserId == userId);

            if (project == null)
            {
                return NotFound(new { message = "Project not found" });
            }

            _context.Projects.Remove(project);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Project deleted successfully" });
        }

        /// <summary>
        /// POST: api/projects/{projectId}/schedule
        /// Smart Scheduler - Automatically schedule incomplete tasks
        /// </summary>
        [HttpPost("{projectId}/schedule")]
        public async Task<ActionResult<ScheduleResponseDto>> ScheduleProject(
            int projectId, 
            [FromBody] ScheduleRequestDto request)
        {
            try
            {
                var userId = GetUserId();
                
                if (userId == 0)
                {
                    return Unauthorized(new { message = "User not authenticated" });
                }

                var result = await _schedulerService.ScheduleProjectTasks(projectId, request, userId);
                
                if (result.ScheduledTasks == null || !result.ScheduledTasks.Any())
                {
                    return NotFound(result);
                }

                return Ok(result);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }
    }
}