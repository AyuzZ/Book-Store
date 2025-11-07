using BookStore.Entities;
using Microsoft.EntityFrameworkCore;

namespace BookStore.Repositories
{
    public class GenreRepository : IGenreRepository
    {
        private ApplicationDBContext _context;

        public GenreRepository(ApplicationDBContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<Genre>> GetAllGenresAsync()
        {
            return await _context.Genres.ToListAsync();
        }

        public async Task<IEnumerable<Genre>> GetActiveGenresAsync()
        {
            return await _context.Genres.Where(g => !g.IsDeleted).ToListAsync();
        }

        public async Task<Genre?> GetGenreByIdAsync(int id)
        {
            return await _context.Genres.FindAsync(id);
        }

        public async Task<Genre> CreateGenreAsync(Genre genre)
        {
            genre.IsDeleted = false; // Ensure new genres are not deleted
            _context.Genres.Add(genre);
            await _context.SaveChangesAsync();
            return genre;
        }

        public async Task<Genre?> UpdateGenreAsync(int id, Genre genre)
        {
            if (!await GenreExistsAsync(id))
                return null;

            var existingGenre = await _context.Genres.FindAsync(id);
            if (existingGenre == null)
                return null;

            // No check for IsDeleted to allow updating soft-deleted genres

            existingGenre.Name = genre.Name;
            existingGenre.Description = genre.Description;

            _context.Genres.Update(existingGenre);
            await _context.SaveChangesAsync();
            return existingGenre;
        }

        public async Task<bool> SoftDeleteGenreAsync(int id)
        {
            var genre = await _context.Genres.FindAsync(id);
            if (genre == null)
                return false;

            genre.IsDeleted = true;
            _context.Genres.Update(genre);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> GenreExistsAsync(int id)
        {
            return await _context.Genres.AnyAsync(g => g.GenreId == id);
        }

        public async Task<bool> GenreExistsByNameAsync(string name)
        {
            return await _context.Genres.AnyAsync(g => g.Name == name);
        }
    }
}