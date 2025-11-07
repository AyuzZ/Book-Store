using BookStore.Entities;

namespace BookStore.Services
{
    public interface IBannerService
    {
        Task<IEnumerable<Banner>> GetAllBannersAsync();
        Task<Banner?> GetBannerByIdAsync(int id);
        Task<IEnumerable<Banner>> GetActiveBannersAsync();
        Task<IEnumerable<Banner>> GetInactiveBannersAsync();
        Task<IEnumerable<Banner>> GetNewlyReleasedBooksBannersAsync();
        Task<Banner> CreateBannerAsync(Banner banner);
        Task UpdateBannerAsync(int id, Banner banner);
        Task DeleteBannerAsync(int id);
        Task<bool> BannerExistsAsync(int id);
        Task CreateNewReleaseBannerAsync(Book book);
    }
}