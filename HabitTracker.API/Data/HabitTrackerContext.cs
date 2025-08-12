using Microsoft.EntityFrameworkCore;
using HabitTracker.API.Models;

namespace HabitTracker.API.Data
{
    public class HabitTrackerContext : DbContext
    {
        public HabitTrackerContext(DbContextOptions<HabitTrackerContext> options) : base(options)
        {
        }

        public DbSet<Habit> Habits { get; set; }
        public DbSet<HabitCompletion> HabitCompletions { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Habit Configuration
            modelBuilder.Entity<Habit>(entity =>
            {
                entity.HasKey(h => h.Id);
                entity.Property(h => h.Name).IsRequired().HasMaxLength(100);
                entity.Property(h => h.Description).HasMaxLength(500);
                entity.Property(h => h.Category).HasMaxLength(50).HasDefaultValue("Personal");
                entity.Property(h => h.Icon).HasMaxLength(10).HasDefaultValue("EditIcon");
                entity.Property(h => h.Color).HasMaxLength(20).HasDefaultValue("blue");
                entity.Property(h => h.Frequency).HasMaxLength(20).HasDefaultValue("daily");
                entity.Property(h => h.Difficulty).HasMaxLength(20).HasDefaultValue("medium");
                entity.Property(h => h.CreatedDate).HasDefaultValueSql("GETUTCDATE()");
            });

            // HabitCompletion Configuration
            modelBuilder.Entity<HabitCompletion>(entity =>
            {
                entity.HasKey(hc => hc.Id);
                entity.Property(hc => hc.Date).HasColumnType("date");
                entity.Property(hc => hc.CreatedAt).HasDefaultValueSql("GETUTCDATE()");

                entity.HasOne(hc => hc.Habit)
                      .WithMany(h => h.Completions)
                      .HasForeignKey(hc => hc.HabitId)
                      .OnDelete(DeleteBehavior.Cascade);

                // Unique constraint to prevent duplicate completions for the same habit on the same date
                entity.HasIndex(hc => new { hc.HabitId, hc.Date }).IsUnique();
            });

            // Seed data
            modelBuilder.Entity<Habit>().HasData(
                new Habit
                {
                    Id = 1,
                    Name = "Drink Water",
                    Description = "Drink 8 glasses of water daily",
                    Category = "Health",
                    Icon = "DropIcon",
                    Color = "blue",
                    Frequency = "daily",
                    Difficulty = "easy",
                    CreatedDate = DateTime.UtcNow.AddDays(-7),
                    CurrentStreak = 5,
                    BestStreak = 12,
                    TotalCompletions = 15
                },
                new Habit
                {
                    Id = 2,
                    Name = "Exercise",
                    Description = "30 minutes of physical activity",
                    Category = "Health",
                    Icon = "RunIcon",
                    Color = "green",
                    Frequency = "daily",
                    Difficulty = "medium",
                    CreatedDate = DateTime.UtcNow.AddDays(-5),
                    CurrentStreak = 3,
                    BestStreak = 8,
                    TotalCompletions = 10
                }
            );
        }
    }
}