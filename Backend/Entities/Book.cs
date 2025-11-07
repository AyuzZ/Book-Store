using System.ComponentModel.DataAnnotations;

namespace BookStore.Entities
{
    public class Book
    {
        [Key]
        public int BookId { get; set; }
        public required string Title { get; set; }
        public required string ISBN { get; set; }
        public required string Description { get; set; }
        public required double Price { get; set; }
        public required string Language { get; set; }
        public required string Format { get; set; }
        //paperback, hardcover, exclusive editions like signed, limited, first, collector’s, author’s, deluxe, etc
        public required int StockQuantity { get; set; }
        public required string Availability { get; set; }
        //stock and physical library access
        public required DateTime PublishedDate { get; set; }
        public required DateTime AddedDate { get; set; }
        public required bool AwardWinner { get; set; } = false;

        //Image
        public string ImageUrl { get; set; }
        public string ImagePublicId { get; set; }
        public string ImageType { get; set; }

        public bool IsDeleted { get; set; } = false;

        //fields for faster retrieval during filtering
        public int RatingCount { get; set; } = 0;
        public double AverageRating { get; set; } = 0;
        public int SoldCount { get; set; } = 0;

        //Relationships
        public required int PublicationId { get; set; }
        public required Publication Publication { get; set; }
        public ICollection<Author> Authors { get; set; } = [];
        public ICollection<Genre> Genres { get; set; } = [];
        public ICollection<Bookmark> Bookmarks { get; set; } = [];
        public ICollection<Review> Reviews { get; set; } = [];
        public ICollection<Discount> Discounts { get; set; } = [];
        
        public ICollection<CartItems> CartItems { get; set; } = [];
    }
}
