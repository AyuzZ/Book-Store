using BookStore.Entities;
using Microsoft.EntityFrameworkCore;

namespace BookStore.Repositories
{
    public class AuthorRepository : IAuthorRepository
    {
        private ApplicationDBContext _context;

        public AuthorRepository(ApplicationDBContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<Author>> GetAllAuthorsAsync()
        {
            return await _context.Authors.ToListAsync();
        }

        public async Task<IEnumerable<Author>> GetActiveAuthorsAsync()
        {
            return await _context.Authors.Where(a => !a.IsDeleted).ToListAsync();
        }

        public async Task<Author?> GetAuthorByIdAsync(int id)
        {
            return await _context.Authors.FindAsync(id);
        }

        public async Task<Author> CreateAuthorAsync(Author author)
        {
            author.IsDeleted = false; // Ensure new authors are not deleted
            _context.Authors.Add(author);
            await _context.SaveChangesAsync();
            return author;
        }

        public async Task<Author?> UpdateAuthorAsync(int id, Author author)
        {
            if (!await AuthorExistsAsync(id))
                return null;

            var existingAuthor = await _context.Authors.FindAsync(id);
            if (existingAuthor == null)
                return null;

            existingAuthor.Name = author.Name;

            _context.Authors.Update(existingAuthor);
            await _context.SaveChangesAsync();
            return existingAuthor;
        }

        public async Task<bool> SoftDeleteAuthorAsync(int id)
        {
            var author = await _context.Authors.FindAsync(id);
            if (author == null)
                return false;

            author.IsDeleted = true;
            _context.Authors.Update(author);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> AuthorExistsAsync(int id)
        {
            return await _context.Authors.AnyAsync(a => a.AuthorId == id);
        }

        public async Task<bool> AuthorExistsByNameAsync(string name)
        {
            return await _context.Authors.AnyAsync(a => a.Name == name);
        }
    }
}