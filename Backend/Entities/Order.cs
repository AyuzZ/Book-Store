using BookStore.Enums;
using System.ComponentModel.DataAnnotations;

namespace BookStore.Entities
{
    public class Order
    {
        [Key]
        public int OrderId { get; set; }
        public required double TotalAmount { get; set; }
        public required double TotalAmountWithIndividualBooksDiscount { get; set; }
        public required double DiscountedPercentage { get; set; }
        public required double FinalTotal { get; set; } //applied to TotalAmountWithIndividualBooksDiscount
        public required int ClaimCode { get; set; }
        public required OrderStatus OrderStatus { get; set; } = OrderStatus.Pending;
        public required DateTime OrderDate { get; set; } = DateTime.UtcNow;

        public required long UserId { get; set; } //memberId
        public required User User { get; set; }    
        public ICollection<OrderItem> OrderItems { get; set; } = [];
    }
}
