using System.ComponentModel.DataAnnotations;

namespace IHMS_api.Models
{
    /// <summary>
    /// Base entity for all UUID-based tables.
    /// </summary>
    public abstract class BaseEntity
    {
        [Key]
        public Guid Id { get; set; }

        public DateTime CreatedAt { get; set; }

        public DateTime UpdatedAt { get; set; }
    }
}