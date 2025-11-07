using Microsoft.AspNetCore.Identity;

namespace BookStore.Entities
{
    public class User : IdentityUser<long>
    {
        public ICollection<Bookmark?> Bookmarks { get; set; } = [];
        public ICollection<Review?> Reviews { get; set; } = [];
        public ICollection<CartItems> CartItems { get; set; } = [];
        public ICollection<Order> Orders { get; set; } = [];

    }
}
