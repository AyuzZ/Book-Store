using BookStore.Entities;
using BookStore.Repositories;

namespace BookStore.Services
{
    public class BannerService : IBannerService
    {
        private readonly IBannerRepository _bannerRepository;
        private readonly IBookRepository _bookRepository;

        public BannerService(IBannerRepository bannerRepository, IBookRepository bookRepository)
        {
            _bannerRepository = bannerRepository;
            _bookRepository = bookRepository;
        }

        public async Task<IEnumerable<Banner>> GetAllBannersAsync()
        {
            return await _bannerRepository.GetAllBannersAsync();
        }

        public async Task<Banner?> GetBannerByIdAsync(int id)
        {
            if (id <= 0)
                throw new ArgumentException("Banner ID must be greater than zero", nameof(id));
            return await _bannerRepository.GetBannerByIdAsync(id);
        }

        public async Task<IEnumerable<Banner>> GetActiveBannersAsync()
        {
            var now = DateTime.UtcNow;
            var allBanners = await _bannerRepository.GetAllBannersAsync();
            return allBanners.Where(b => b.StartDate <= now && b.EndDate >= now);
        }

        public async Task<IEnumerable<Banner>> GetInactiveBannersAsync()
        {
            var now = DateTime.UtcNow;
            var allBanners = await _bannerRepository.GetAllBannersAsync();
            return allBanners.Where(b => b.StartDate > now || b.EndDate < now);
        }

        public async Task<IEnumerable<Banner>> GetNewlyReleasedBooksBannersAsync()
        {
            var allBanners = await _bannerRepository.GetAllBannersAsync();
            return allBanners.Where(b => b.BannerTitle == "New Release");
        }

        public async Task<Banner> CreateBannerAsync(Banner banner)
        {
            ValidateBanner(banner);
            return await _bannerRepository.AddBannerAsync(banner);
        }

        public async Task UpdateBannerAsync(int id, Banner banner)
        {
            if (id <= 0)
                throw new ArgumentException("Banner ID must be greater than zero", nameof(id));
            if (id != banner.BannerId)
                throw new ArgumentException("Banner ID mismatch", nameof(id));

            ValidateBanner(banner);

            var existingBanner = await _bannerRepository.GetBannerByIdAsync(id);
            if (existingBanner == null)
                throw new InvalidOperationException($"Banner with ID {id} not found");

            await _bannerRepository.UpdateBannerAsync(banner);
        }

        public async Task DeleteBannerAsync(int id)
        {
            if (id <= 0)
                throw new ArgumentException("Banner ID must be greater than zero", nameof(id));
            if (!await _bannerRepository.BannerExistsAsync(id))
                throw new InvalidOperationException($"Banner with ID {id} not found");

            await _bannerRepository.DeleteBannerAsync(id);
        }

        public async Task<bool> BannerExistsAsync(int id)
        {
            if (id <= 0)
                throw new ArgumentException("Banner ID must be greater than zero", nameof(id));
            return await _bannerRepository.BannerExistsAsync(id);
        }

        public async Task CreateNewReleaseBannerAsync(Book book)
        {
            var banner = new Banner
            {
                BannerTitle = "New Release",
                BannerDescription = book.Title,
                StartDate = book.AddedDate,
                EndDate = book.AddedDate.AddDays(2)
            };

            await CreateBannerAsync(banner);
        }

        private static void ValidateBanner(Banner banner)
        {
            if (banner == null)
                throw new ArgumentNullException(nameof(banner), "Banner cannot be null");
            if (string.IsNullOrWhiteSpace(banner.BannerTitle))
                throw new ArgumentException("Banner title cannot be null or empty", nameof(banner.BannerTitle));
            if (string.IsNullOrWhiteSpace(banner.BannerDescription))
                throw new ArgumentException("Banner description cannot be null or empty", nameof(banner.BannerDescription));
            if (banner.StartDate > banner.EndDate)
                throw new ArgumentException("Start date cannot be after end date", nameof(banner.StartDate));
        }
    }
}