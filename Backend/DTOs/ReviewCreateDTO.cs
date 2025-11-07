using System.ComponentModel.DataAnnotations;

namespace BookStore.DTOs
{
    public class ReviewCreateDTO
    {
        [Required]
        public string ReviewText { get; set; }

        [Required]
        [Range(1, 5, ErrorMessage = "Rating must be between 1 and 5")]
        public int Rating { get; set; }

        [Required]
        public int UserId { get; set; }

        [Required]
        public int BookId { get; set; }
    }
}