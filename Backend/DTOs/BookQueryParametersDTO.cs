namespace BookStore.DTOs
{
    public class BookQueryParametersDTO
    {
        public int PageNumber { get; set; } = 1;
        public int PageSize { get; set; } = 8;

        //filter
        public List<string>? AuthorIds { get; set; }
        public List<string>? PublicationIds { get; set; }
        public List<string>? GenreIds { get; set; }
        public string? Availability { get; set; }
        public string? Language { get; set; }
        public string? Format { get; set; }
        public double? MinPrice { get; set; }
        public double? MaxPrice { get; set; }
        public double? Rating { get; set; }

        //search
        public string? SearchTerm { get; set; }

        //sort
        public string? SortBy { get; set; } = "Title";
        public bool SortAscending { get; set; } = true;

        //tabs
        public bool? BestSellers { get; set; } = false;
        public bool? AwardWinners { get; set; } = false;
        public bool? NewReleases { get; set; } = false;
        public bool? NewArrivals { get; set; } = false;
        public bool? ComingSoon { get; set; } = false;
        //public bool? Deals { get; set; } = false;

    }
}
