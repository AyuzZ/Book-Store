using BookStore.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace BookStore
{
    public class ApplicationDBContext : IdentityDbContext<User, Role, long>
    {
        public ApplicationDBContext(DbContextOptions<ApplicationDBContext> options) : base(options)
        {
        }

        public DbSet<Book> Books { get; set; }
        public DbSet<Author> Authors { get; set; }
        public DbSet<Genre> Genres { get; set; }
        public DbSet<Publication> Publications { get; set; }
        public DbSet<Review> Reviews { get; set; }
        public DbSet<Banner> Banners { get; set; }
        public DbSet<Bookmark> Bookmarks { get; set; }
        public DbSet<Discount> Discounts { get; set; }
        public DbSet<CartItems> CartItems { get; set; }
        public DbSet<Order> Orders { get; set; }
        public DbSet<OrderItem> OrderItems { get; set; }

        protected override void OnModelCreating(ModelBuilder builder)
        {
            base.OnModelCreating(builder);
            //Seeding default roles
            builder.Entity<Role>().HasData(
                new Role
                {
                    Id = 1,
                    Name = "SuperAdmin",
                    NormalizedName = "SUPERADMIN",
                }, new Role
                {
                    Id = 2,
                    Name = "Admin",
                    NormalizedName = "ADMIN",
                }, new Role
                {
                    Id = 3,
                    Name = "User",
                    NormalizedName = "USER",
                }
            );

            //Seeding Superadmin account
            //Creating super admin instance
            var hasher = new PasswordHasher<User>();
            var superAdmin = new User
                {
                    Id = 1,
                    UserName = "superadmin",
                    NormalizedUserName = "SUPERADMIN",
                    Email = "superadmin@bookstore.com",
                    NormalizedEmail = "SUPERADMIN@BOOKSTORE.COM",
                    EmailConfirmed = true,
            };
            superAdmin.PasswordHash = hasher.HashPassword(superAdmin, "SuperAdmin@123");

            //Seeding it
            builder.Entity<User>().HasData(superAdmin);

            //Providing superadmin role to superadmin account
            builder.Entity<IdentityUserRole<long>>().HasData(
                new IdentityUserRole<long>
                {
                    RoleId = 1,
                    UserId = superAdmin.Id
                }
            );

        }
    }

}
