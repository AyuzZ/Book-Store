using BookStore.DTOs;
using BookStore.Entities;
using BookStore.Repositories;

namespace BookStore.Services
{
    public class GenreService : IGenreService
    {
        private IGenreRepository _genreRepository;

        public GenreService(IGenreRepository genreRepository)
        {
            _genreRepository = genreRepository;
        }

        public async Task<IEnumerable<GenreResponseDTO>> GetAllGenresAsync()
        {
            var genres = await _genreRepository.GetAllGenresAsync();
            return genres.Select(ConvertToGenreResponseDTO).ToList();
        }

        public async Task<IEnumerable<GenreResponseDTO>> GetActiveGenresAsync()
        {
            var activeGenres = await _genreRepository.GetActiveGenresAsync();
            return activeGenres.Select(ConvertToGenreResponseDTO).ToList();
        }

        public async Task<GenreResponseDTO?> GetGenreByIdAsync(int id)
        {
            var genre = await _genreRepository.GetGenreByIdAsync(id);
            return genre is null ? null : ConvertToGenreResponseDTO(genre);
        }

        public async Task<Genre?> GetGenreEntityByIdAsync(int id)
        {
            return await _genreRepository.GetGenreByIdAsync(id);
        }

        public async Task<Genre> CreateGenreAsync(GenreCreateDTO genreDto)
        {
            var genreExists = await _genreRepository.GenreExistsByNameAsync(genreDto.Name);
            if (genreExists)
            {
                throw new Exception("Genre already exists");
            }

            var genre = new Genre
            {
                Name = genreDto.Name,
                Description = genreDto.Description,
                IsDeleted = false // Explicitly set to false when creating new genre
            };

            return await _genreRepository.CreateGenreAsync(genre);
        }

        public async Task<GenreResponseDTO?> UpdateGenreAsync(int id, GenreUpdateDTO genreDto)
        {
            var genre = new Genre
            {
                GenreId = id,
                Name = genreDto.Name,
                Description = genreDto.Description
            };

            var updatedGenre = await _genreRepository.UpdateGenreAsync(id, genre);
            return updatedGenre is null ? null : ConvertToGenreResponseDTO(updatedGenre);
        }

        private GenreResponseDTO ConvertToGenreResponseDTO(Genre genre)
        {
            return new GenreResponseDTO
            {
                GenreId = genre.GenreId,
                Name = genre.Name,
                Description = genre.Description,
                IsDeleted = genre.IsDeleted
            };
        }

        public async Task<bool> SoftDeleteGenreAsync(int id)
        {
            return await _genreRepository.SoftDeleteGenreAsync(id);
        }
    }
}