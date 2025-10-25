namespace Backend.DTOs.Projects
{
    public class ScheduleRequestDto
    {
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public int DailyWorkHours { get; set; } = 8;
        public List<string> WorkingDays { get; set; } = new List<string> 
        { 
            "Monday", "Tuesday", "Wednesday", "Thursday", "Friday" 
        };
    }
}