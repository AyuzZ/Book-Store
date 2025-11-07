using BookStore.Entities;
using Microsoft.EntityFrameworkCore;

namespace BookStore.Repositories
{
    public class BannerRepository : IBannerRepository
    {
        private readonly ApplicationDBContext _context;

        public BannerRepository(ApplicationDBContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<Banner>> GetAllBannersAsync()
        {
            return await _context.Banners
                .OrderByDescending(b => b.CreatedAt)
                .ToListAsync();
        }

        public async Task<Banner?> GetBannerByIdAsync(int id)
        {
            return await _context.Banners.FindAsync(id);
        }

        public async Task<Banner> AddBannerAsync(Banner banner)
        {
            banner.CreatedAt = DateTime.UtcNow;
            await _context.Banners.AddAsync(banner);
            await _context.SaveChangesAsync();
            return banner;
        }

        public async Task UpdateBannerAsync(Banner banner)
        {
            _context.Banners.Update(banner);
            await _context.SaveChangesAsync();
        }

        public async Task DeleteBannerAsync(int id)
        {
            var banner = await _context.Banners.FindAsync(id);
            if (banner != null)
            {
                _context.Banners.Remove(banner);
                await _context.SaveChangesAsync();
            }
        }

        public async Task<bool> BannerExistsAsync(int id)
        {
            return await _context.Banners.AnyAsync(b => b.BannerId == id);
        }
    }
}