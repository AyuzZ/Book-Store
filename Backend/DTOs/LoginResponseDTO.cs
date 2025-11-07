namespace BookStore.DTOs
{
    public class LoginResponseDTO
    {
        public required string Token { get; set; }
        public required long UserId { get; set; }
        public required string UserName { get; set; }
        public required IList<string> Roles { get; set; }
    }
}
