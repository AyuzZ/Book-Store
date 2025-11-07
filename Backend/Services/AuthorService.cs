using BookStore.DTOs;
using BookStore.Entities;
using BookStore.Repositories;

namespace BookStore.Services
{
    public class AuthorService : IAuthorService
    {
        private IAuthorRepository _authorRepository;

        public AuthorService(IAuthorRepository authorRepository)
        {
            _authorRepository = authorRepository;
        }

        public async Task<IEnumerable<AuthorResponseDTO>> GetAllAuthorsAsync()
        {
            var authors = await _authorRepository.GetAllAuthorsAsync();
            return authors.Select(ConvertToAuthorResponseDTO).ToList();
        }

        public async Task<IEnumerable<AuthorResponseDTO>> GetActiveAuthorsAsync()
        {
            var activeAuthors = await _authorRepository.GetActiveAuthorsAsync();
            return activeAuthors.Select(ConvertToAuthorResponseDTO).ToList();
        }

        public async Task<AuthorResponseDTO?> GetAuthorByIdAsync(int id)
        {
            var author = await _authorRepository.GetAuthorByIdAsync(id);
            return author is null ? null : ConvertToAuthorResponseDTO(author);
        }

        public async Task<Author?> GetAuthorEntityByIdAsync(int id)
        {
            return await _authorRepository.GetAuthorByIdAsync(id);
        }

        public async Task<Author> CreateAuthorAsync(AuthorCreateDTO authorDto)
        {
            var authorExists = await _authorRepository.AuthorExistsByNameAsync(authorDto.Name);
            if (authorExists)
            {
                throw new Exception("Author already exists");
            }

            var author = new Author
            {
                Name = authorDto.Name,
                IsDeleted = false // Explicitly set to false when creating new author
            };

            return await _authorRepository.CreateAuthorAsync(author);
        }

        public async Task<AuthorResponseDTO?> UpdateAuthorAsync(int id, AuthorUpdateDTO authorDto)
        {
            var author = new Author
            {
                AuthorId = id,
                Name = authorDto.Name
            };

            var updatedAuthor = await _authorRepository.UpdateAuthorAsync(id, author);
            return updatedAuthor is null ? null : ConvertToAuthorResponseDTO(updatedAuthor);
        }

        private AuthorResponseDTO ConvertToAuthorResponseDTO(Author author)
        {
            return new AuthorResponseDTO
            {
                AuthorId = author.AuthorId,
                Name = author.Name,
                IsDeleted = author.IsDeleted
            };
        }

        public async Task<bool> SoftDeleteAuthorAsync(int id)
        {
            return await _authorRepository.SoftDeleteAuthorAsync(id);
        }
    }
}