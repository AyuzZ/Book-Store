namespace BookStore.DTOs
{
    public class BannerDTO
    {
        public int BannerId { get; set; }
        public required string BannerTitle { get; set; }
        public required string BannerDescription { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public DateTime CreatedAt { get; set; }
    }

    public class BannerCreateDTO
    {
        public required string BannerTitle { get; set; }
        public required string BannerDescription { get; set; }
        public required DateTime StartDate { get; set; }
        public required DateTime EndDate { get; set; }
    }

    public class BannerUpdateDTO
    {
        public required string BannerTitle { get; set; }
        public required string BannerDescription { get; set; }
        public required DateTime StartDate { get; set; }
        public required DateTime EndDate { get; set; }
    }
}