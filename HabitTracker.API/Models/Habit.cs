using System.ComponentModel.DataAnnotations;

namespace HabitTracker.API.Models
{
    public class Habit
    {
        public int Id { get; set; }

        [Required]
        [MaxLength(100)]
        public string Name { get; set; } = string.Empty;

        [MaxLength(500)]
        public string Description { get; set; } = string.Empty;

        [MaxLength(50)]
        public string Category { get; set; } = "Personal";

        [MaxLength(10)]
        public string Icon { get; set; } = "Icon";

        [MaxLength(20)]
        public string Color { get; set; } = "blue";

        [MaxLength(20)]
        public string Frequency { get; set; } = "daily";

        [MaxLength(20)]
        public string Difficulty { get; set; } = "medium";

        public DateTime CreatedDate { get; set; }
        public int CurrentStreak { get; set; }
        public int BestStreak { get; set; }
        public int TotalCompletions { get; set; }

        public List<HabitCompletion> Completions { get; set; } = new List<HabitCompletion>();
    }

    public class HabitCompletion
    {
        public int Id { get; set; }
        public int HabitId { get; set; }
        public DateTime Date { get; set; }
        public bool Completed { get; set; }
        public DateTime CreatedAt { get; set; }

        public Habit Habit { get; set; } = null!;
    }

    // DTOs for API
    public class CreateHabitDto
    {
        [Required]
        [MaxLength(100)]
        public string Name { get; set; } = string.Empty;

        [MaxLength(500)]
        public string Description { get; set; } = string.Empty;

        [MaxLength(50)]
        public string Category { get; set; } = "Personal";

        [MaxLength(10)]
        public string Icon { get; set; } = "Icon";

        [MaxLength(20)]
        public string Color { get; set; } = "blue";

        [MaxLength(20)]
        public string Frequency { get; set; } = "daily";

        [MaxLength(20)]
        public string Difficulty { get; set; } = "medium";
    }

    public class ToggleCompletionDto
    {
        public DateTime Date { get; set; }
    }
}