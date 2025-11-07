using Microsoft.IdentityModel.Tokens;
using System.ComponentModel.DataAnnotations;
using System.Text;

namespace BookStore.Configs
{
    public class JwtOptions
    {

        public const string SectionName = "Jwt";

        public required string Issuer { get; set; }
        public required string Audience { get; set; }

        [MinLength(32)]
        public required string Secret { get; set;}

        public SymmetricSecurityKey SymmetricSecurityKey => new(Encoding.UTF8.GetBytes(Secret));

        [Range(1, int.MaxValue)]
        public int ExpiryHours { get; set; }
        public DateTime ExpiryDate => DateTime.UtcNow.AddHours(ExpiryHours);

    }
}
