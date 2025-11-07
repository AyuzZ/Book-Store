namespace BookStore.DTOs
{
    public class StaffRegisterDTO
    {
        public required string UserName { get; set; }
        public required string Email { get; set; }
        public required string Password { get; set; }
        public required string ConfirmPassword { get; set; }
        public required string RoleName { get; set; }

    }
}
