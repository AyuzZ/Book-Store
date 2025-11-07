namespace BookStore.DTOs
{
    public class CartResponseDTO
    {
        public ICollection<CartItemResponseDTO> CartItems { get; set; } = [];
        public double TotalAmount { get; set; }
    }
}
