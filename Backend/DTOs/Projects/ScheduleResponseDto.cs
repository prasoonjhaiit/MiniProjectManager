namespace Backend.DTOs.Projects
{
    public class ScheduledTaskDto
    {
        public int TaskId { get; set; }
        public string Title { get; set; }
        public DateTime ScheduledDate { get; set; }
        public int EstimatedHours { get; set; }
    }

    public class ScheduleResponseDto
    {
        public List<ScheduledTaskDto> ScheduledTasks { get; set; } = new();
        public string Message { get; set; }
    }
}