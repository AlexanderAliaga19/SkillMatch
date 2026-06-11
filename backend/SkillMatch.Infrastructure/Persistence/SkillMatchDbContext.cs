/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking;
using SkillMatch.Domain.Model;

namespace SkillMatch.Infrastructure.Persistence;

public sealed class SkillMatchDbContext(DbContextOptions<SkillMatchDbContext> options) : DbContext(options)
{
    public DbSet<User> Users => Set<User>();
    public DbSet<MentorProfile> MentorProfiles => Set<MentorProfile>();
    public DbSet<StudentProfile> StudentProfiles => Set<StudentProfile>();
    public DbSet<HelpRequest> HelpRequests => Set<HelpRequest>();
    public DbSet<Skill> Skills => Set<Skill>();
    public DbSet<MentorMatch> MentorMatches => Set<MentorMatch>();
    public DbSet<Review> Reviews => Set<Review>();
    public DbSet<MentoringSession> MentoringSessions => Set<MentoringSession>();
    public DbSet<AvailabilitySlot> AvailabilitySlots => Set<AvailabilitySlot>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        var stringListComparer = new ValueComparer<List<string>>(
            (firstList, secondList) => ReferenceEquals(firstList, secondList)
                || (firstList != null && secondList != null && firstList.SequenceEqual(secondList)),
            list => list == null
                ? 0
                : list.Aggregate(0, (hash, value) => HashCode.Combine(hash, value.GetHashCode())),
            list => list == null ? new List<string>() : list.ToList());

        modelBuilder.Entity<User>()
            .HasIndex(user => user.Email)
            .IsUnique();

        modelBuilder.Entity<MentorProfile>()
            .Property(mentor => mentor.Rating)
            .HasPrecision(3, 2);

        var mentorSkillsProperty = modelBuilder.Entity<MentorProfile>()
            .Property(mentor => mentor.Skills)
            .HasConversion(
                skills => string.Join(',', skills),
                skills => skills.Split(',', StringSplitOptions.RemoveEmptyEntries).ToList()
            );

        mentorSkillsProperty.Metadata.SetValueComparer(stringListComparer);

        modelBuilder.Entity<MentorProfile>()
            .HasMany(mentor => mentor.Availability)
            .WithOne()
            .HasForeignKey(slot => slot.MentorProfileId)
            .OnDelete(DeleteBehavior.Cascade);

        var studentSkillsProperty = modelBuilder.Entity<StudentProfile>()
            .Property(profile => profile.SkillsToImprove)
            .HasConversion(
                skills => string.Join(',', skills),
                skills => skills.Split(',', StringSplitOptions.RemoveEmptyEntries).ToList()
            );

        studentSkillsProperty.Metadata.SetValueComparer(stringListComparer);

        modelBuilder.Entity<Review>()
            .HasIndex(review => review.HelpRequestId)
            .IsUnique();

        modelBuilder.Entity<MentoringSession>()
            .HasIndex(session => session.HelpRequestId)
            .IsUnique();
    }
}
