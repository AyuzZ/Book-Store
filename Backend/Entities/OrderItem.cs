using System.ComponentModel.DataAnnotations;

namespace BookStore.Entities
{
    public class OrderItem
    {
        [Key]
        public int OrderItemId { get; set; }
        public int Quantity { get; set; }
        public int BookId { get; set; }
        public Book Book { get; set; }
        public double LineTotal { get; set; }
        public double DiscountedPercentage { get; set; }
        public double DiscountedLineTotal { get; set; }
        public int OrderId { get; set; }
        public Order Order { get; set; }
    }
}
