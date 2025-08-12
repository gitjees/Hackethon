using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using HabitTracker.API.Data;
using HabitTracker.API.Models;

namespace HabitTracker.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class HabitsController : ControllerBase
    {
        private readonly HabitTrackerContext _context;
        private readonly ILogger<HabitsController> _logger;

        public HabitsController(HabitTrackerContext context, ILogger<HabitsController> logger)
        {
            _context = context;
            _logger = logger;
        }

        // GET: api/habits
        [HttpGet]
        public async Task<ActionResult<IEnumerable<object>>> GetHabits()
        {
            try
            {
                var today = DateTime.Today;
                var habits = await _context.Habits
                    .Include(h => h.Completions.Where(c => c.Date >= today.AddDays(-30))) // Last 30 days
                    .Select(h => new
                    {
                        h.Id,
                        h.Name,
                        h.Description,
                        h.Category,
                        h.Icon,
                        h.Color,
                        h.Frequency,
                        h.Difficulty,
                        h.CreatedDate,
                        h.CurrentStreak,
                        h.BestStreak,
                        h.TotalCompletions,
                        Completions = h.Completions.Select(c => new
                        {
                            c.Id,
                            c.Date,
                            c.Completed
                        }).ToList(),
                        CompletedToday = h.Completions.Any(c => c.Date == today && c.Completed)
                    })
                    .ToListAsync();

                return Ok(habits);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving habits");
                return StatusCode(500, "Internal server error");
            }
        }

        // GET: api/habits/{id}
        [HttpGet("{id}")]
        public async Task<ActionResult<Habit>> GetHabit(int id)
        {
            try
            {
                var habit = await _context.Habits
                    .Include(h => h.Completions)
                    .FirstOrDefaultAsync(h => h.Id == id);

                if (habit == null)
                {
                    return NotFound();
                }

                return Ok(habit);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving habit {HabitId}", id);
                return StatusCode(500, "Internal server error");
            }
        }

        // POST: api/habits
        [HttpPost]
        public async Task<ActionResult<Habit>> CreateHabit(CreateHabitDto habitDto)
        {
            try
            {
                var habit = new Habit
                {
                    Name = habitDto.Name,
                    Description = habitDto.Description,
                    Category = habitDto.Category,
                    Icon = habitDto.Icon,
                    Color = habitDto.Color,
                    Frequency = habitDto.Frequency,
                    Difficulty = habitDto.Difficulty,
                    CreatedDate = DateTime.UtcNow,
                    CurrentStreak = 0,
                    BestStreak = 0,
                    TotalCompletions = 0
                };

                _context.Habits.Add(habit);
                await _context.SaveChangesAsync();

                return CreatedAtAction(nameof(GetHabit), new { id = habit.Id }, habit);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error creating habit");
                return StatusCode(500, "Internal server error");
            }
        }

        // PUT: api/habits/{id}
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateHabit(int id, CreateHabitDto habitDto)
        {
            try
            {
                var habit = await _context.Habits.FindAsync(id);
                if (habit == null)
                {
                    return NotFound();
                }

                habit.Name = habitDto.Name;
                habit.Description = habitDto.Description;
                habit.Category = habitDto.Category;
                habit.Icon = habitDto.Icon;
                habit.Color = habitDto.Color;
                habit.Frequency = habitDto.Frequency;
                habit.Difficulty = habitDto.Difficulty;

                await _context.SaveChangesAsync();
                return NoContent();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error updating habit {HabitId}", id);
                return StatusCode(500, "Internal server error");
            }
        }

        // DELETE: api/habits/{id}
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteHabit(int id)
        {
            try
            {
                var habit = await _context.Habits.FindAsync(id);
                if (habit == null)
                {
                    return NotFound();
                }

                _context.Habits.Remove(habit);
                await _context.SaveChangesAsync();

                return NoContent();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error deleting habit {HabitId}", id);
                return StatusCode(500, "Internal server error");
            }
        }

        // POST: api/habits/{id}/toggle
        [HttpPost("{id}/toggle")]
        public async Task<ActionResult> ToggleHabitCompletion(int id, ToggleCompletionDto dto)
        {
            try
            {
                var habit = await _context.Habits
                    .Include(h => h.Completions)
                    .FirstOrDefaultAsync(h => h.Id == id);

                if (habit == null)
                {
                    return NotFound();
                }

                var date = dto.Date.Date;
                var existingCompletion = habit.Completions.FirstOrDefault(c => c.Date == date);

                if (existingCompletion != null)
                {
                    // Toggle existing completion
                    existingCompletion.Completed = !existingCompletion.Completed;

                    if (existingCompletion.Completed)
                    {
                        habit.TotalCompletions++;
                    }
                    else
                    {
                        habit.TotalCompletions = Math.Max(0, habit.TotalCompletions - 1);
                    }
                }
                else
                {
                    // Create new completion
                    var completion = new HabitCompletion
                    {
                        HabitId = id,
                        Date = date,
                        Completed = true,
                        CreatedAt = DateTime.UtcNow
                    };

                    _context.HabitCompletions.Add(completion);
                    habit.TotalCompletions++;
                }

                // Calculate streaks
                CalculateStreaks(habit);

                await _context.SaveChangesAsync();

                return Ok(new { success = true });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error toggling habit completion for habit {HabitId}", id);
                return StatusCode(500, "Internal server error");
            }
        }

        // GET: api/habits/{id}/stats
        [HttpGet("{id}/stats")]
        public async Task<ActionResult> GetHabitStats(int id)
        {
            try
            {
                var habit = await _context.Habits
                    .Include(h => h.Completions)
                    .FirstOrDefaultAsync(h => h.Id == id);

                if (habit == null)
                {
                    return NotFound();
                }

                var completions = habit.Completions.Where(c => c.Completed).ToList();
                var today = DateTime.Today;

                var stats = new
                {
                    TotalCompletions = habit.TotalCompletions,
                    CurrentStreak = habit.CurrentStreak,
                    BestStreak = habit.BestStreak,
                    CompletionRate = CalculateCompletionRate(habit),
                    WeeklyData = GetWeeklyData(completions),
                    MonthlyData = GetMonthlyData(completions)
                };

                return Ok(stats);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting stats for habit {HabitId}", id);
                return StatusCode(500, "Internal server error");
            }
        }

        private void CalculateStreaks(Habit habit)
        {
            var completions = habit.Completions
                .Where(c => c.Completed)
                .OrderByDescending(c => c.Date)
                .ToList();

            if (!completions.Any())
            {
                habit.CurrentStreak = 0;
                return;
            }

            // Calculate current streak
            var currentStreak = 0;
            var today = DateTime.Today;

            // Check if completed today or yesterday (to handle timezone issues)
            var latestCompletion = completions.First().Date;
            if (latestCompletion == today || latestCompletion == today.AddDays(-1))
            {
                var currentDate = latestCompletion;
                foreach (var completion in completions)
                {
                    if (completion.Date == currentDate)
                    {
                        currentStreak++;
                        currentDate = currentDate.AddDays(-1);
                    }
                    else
                    {
                        break;
                    }
                }
            }

            habit.CurrentStreak = currentStreak;

            // Update best streak if current is better
            if (currentStreak > habit.BestStreak)
            {
                habit.BestStreak = currentStreak;
            }
        }

        private double CalculateCompletionRate(Habit habit)
        {
            var daysSinceCreation = (DateTime.Today - habit.CreatedDate.Date).Days + 1;
            return daysSinceCreation > 0 ? (double)habit.TotalCompletions / daysSinceCreation * 100 : 0;
        }

        private object GetWeeklyData(List<HabitCompletion> completions)
        {
            var weekData = new List<object>();
            var today = DateTime.Today;

            for (int i = 6; i >= 0; i--)
            {
                var date = today.AddDays(-i);
                var completed = completions.Any(c => c.Date == date);
                weekData.Add(new { Date = date.ToString("MM/dd"), Completed = completed ? 1 : 0 });
            }

            return weekData;
        }

        private object GetMonthlyData(List<HabitCompletion> completions)
        {
            var monthData = new List<object>();
            var today = DateTime.Today;

            for (int i = 29; i >= 0; i--)
            {
                var date = today.AddDays(-i);
                var completed = completions.Any(c => c.Date == date);
                monthData.Add(new
                {
                    Date = date.ToString("yyyy-MM-dd"),
                    Value = completed ? 1 : 0,
                    Day = date.Day
                });
            }

            return monthData;
        }
    }
}