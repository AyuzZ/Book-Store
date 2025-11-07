using System.ComponentModel.DataAnnotations;

namespace BookStore.Entities;

public class Discount
{
    [Key]
    public int DiscountId { get; set; }
    public required double DiscountPercentage { get; set; }
    public required DateTime StartDate { get; set; }
    public required DateTime EndDate { get; set; }
    public required int BookId { get; set; }
    public required Book Book { get; set; }
}
