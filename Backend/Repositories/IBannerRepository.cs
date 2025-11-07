using BookStore.Entities;

namespace BookStore.Repositories
{
    public interface IBannerRepository
    {
        Task<IEnumerable<Banner>> GetAllBannersAsync();
        Task<Banner?> GetBannerByIdAsync(int id);
        Task<Banner> AddBannerAsync(Banner banner);
        Task UpdateBannerAsync(Banner banner);
        Task DeleteBannerAsync(int id);
        Task<bool> BannerExistsAsync(int id);
    }
}