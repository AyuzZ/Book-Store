using System.ComponentModel.DataAnnotations;

namespace BookStore.Entities
{
    public class Review
    {
        [Key]
        public int ReviewId { get; set; }

        [Required]
        public required string ReviewText { get; set; }

        [Range(1, 5)]
        public required int Rating { get; set; }

        public required DateTime ReviewDate { get; set; }

        // Foreign Keys
        public required long UserId { get; set; }
        public required User User { get; set; }

        public required int BookId { get; set; }
        public required Book Book { get; set; }
    }

}