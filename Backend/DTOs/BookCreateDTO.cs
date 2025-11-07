namespace BookStore.DTOs;

public class BookCreateDTO
{
    public required string Title { get; set; }
    public required string ISBN { get; set; }
    public required string Description { get; set; }
    public required double Price { get; set; }
    public required string Language { get; set; }
    public required string Format { get; set; }
    public required int StockQuantity { get; set; }
    public required string Availability { get; set; }
    public required DateTime PublishedDate { get; set; }

    //released or coming soon? - if its coming soon, provide arrival date with future date, else leave it null
    public required bool HasArrived { get; set; } = true;
    public DateTime? ArrivalDate { get; set; } = null;
    public bool? AwardWinner { get; set; } = false;

    //Publications, Authors, Genres
    public required bool ContainsNewPublication { get; set; } = false;
    public required bool ContainsNewAuthor { get; set; } = false;
    public required bool ContainsNewGenre { get; set; } = false;

    //if existing get ids
    public int? ExistingPublicationId { get; set; }
    public List<int> ExistingAuthorIds { get; set; } = [];
    public List<int> ExistingGenreIds { get; set; } = [];

    //if new, get their create dtos
    public PublicationCreateDTO? NewPublication { get; set; }
    public List<AuthorCreateDTO> NewAuthors { get; set; } = [];
    public List<GenreCreateDTO> NewGenres { get; set; } = [];

}
