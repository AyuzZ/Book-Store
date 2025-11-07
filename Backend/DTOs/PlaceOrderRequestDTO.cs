namespace BookStore.DTOs
{
    public class PlaceOrderRequestDTO
    {
        public long UserId { get; set; }
        public ICollection<CartItemResponseDTO> CartItems { get; set; } = [];
        public double TotalAmount { get; set; }
    }
}
