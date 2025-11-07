using BookStore.DTOs;
using BookStore.Entities;

namespace BookStore.Services
{
    public interface IGenreService
    {
        Task<IEnumerable<GenreResponseDTO>> GetActiveGenresAsync(); 
        Task<IEnumerable<GenreResponseDTO>> GetAllGenresAsync();
        Task<GenreResponseDTO?> GetGenreByIdAsync(int id);
        Task<Genre?> GetGenreEntityByIdAsync(int id);
        Task<Genre> CreateGenreAsync(GenreCreateDTO genreDto);
        Task<bool> SoftDeleteGenreAsync(int id); 
        Task<GenreResponseDTO?> UpdateGenreAsync(int id, GenreUpdateDTO genreDto);
    }
}