using System.ComponentModel.DataAnnotations;

namespace BookStore.Entities
{
    public class CartItems
    {
        [Key]
        public int CartItemID { get; set; }      
        public required double LineTotal { get; set; }
        public required long UserId { get; set; }
        public required User User { get; set; }
        public required int Quantity { get; set; }
        public required int BookId { get; set; }
        public required Book Book { get; set; }

    }
}
