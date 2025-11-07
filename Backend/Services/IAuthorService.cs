using BookStore.DTOs;
using BookStore.Entities;

namespace BookStore.Services
{
    public interface IAuthorService
    {
        
        Task<IEnumerable<AuthorResponseDTO>> GetAllAuthorsAsync();
        Task<AuthorResponseDTO?> GetAuthorByIdAsync(int id);
        Task<IEnumerable<AuthorResponseDTO>> GetActiveAuthorsAsync();
        Task<Author?> GetAuthorEntityByIdAsync(int id);
        Task<Author> CreateAuthorAsync(AuthorCreateDTO authorDto);
        Task<AuthorResponseDTO?> UpdateAuthorAsync(int id, AuthorUpdateDTO authorDto);
        Task<bool> SoftDeleteAuthorAsync(int id);
        
    }
}