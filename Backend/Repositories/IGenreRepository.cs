using BookStore.Entities;

namespace BookStore.Repositories
{
    public interface IGenreRepository
    {
        Task<IEnumerable<Genre>> GetAllGenresAsync();
        Task<IEnumerable<Genre>> GetActiveGenresAsync(); 
        Task<Genre?> GetGenreByIdAsync(int id);
        Task<Genre> CreateGenreAsync(Genre genre);
        Task<Genre?> UpdateGenreAsync(int id, Genre genre);
        Task<bool> SoftDeleteGenreAsync(int id); 
        Task<bool> GenreExistsAsync(int id);
        Task<bool> GenreExistsByNameAsync(string name);
    }
}