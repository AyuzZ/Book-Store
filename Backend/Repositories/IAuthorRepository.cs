using BookStore.Entities;

namespace BookStore.Repositories
{
    public interface IAuthorRepository
    {
        Task<IEnumerable<Author>> GetAllAuthorsAsync();
        Task<IEnumerable<Author>> GetActiveAuthorsAsync();
        Task<Author?> GetAuthorByIdAsync(int id);
        Task<Author> CreateAuthorAsync(Author author);
        Task<Author?> UpdateAuthorAsync(int id, Author author);
        Task<bool> SoftDeleteAuthorAsync(int id);
        Task<bool> AuthorExistsAsync(int id);
        Task<bool> AuthorExistsByNameAsync(string name);
    }
}