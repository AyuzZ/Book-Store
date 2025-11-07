using System.ComponentModel.DataAnnotations;

namespace BookStore.DTOs
{
    public class ReviewUpdateDTO
    {
        [Required]
        public string ReviewText { get; set; }

        [Required]
        [Range(1, 5, ErrorMessage = "Rating must be between 1 and 5")]
        public int Rating { get; set; }
    }
}