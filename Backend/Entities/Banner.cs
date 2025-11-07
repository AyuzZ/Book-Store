using System.ComponentModel.DataAnnotations;

namespace BookStore.Entities
{
    public class Banner
    {
        [Key]
        public int BannerId { get; set; }
        public required string BannerTitle { get; set; }
        public required string BannerDescription { get; set; }
        public required DateTime StartDate { get; set; }
        public required DateTime EndDate { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}

