using BookStore.Entities;
using System.Security.Claims;

namespace BookStore.Services
{
    public interface IJwtTokenService
    {
        Task<string> GenerateUserToken(User user);
        string GenerateToken(IEnumerable<Claim> claims);
    }
}
