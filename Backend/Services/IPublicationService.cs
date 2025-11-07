using BookStore.DTOs;
using BookStore.Entities;

namespace BookStore.Services
{
    public interface IPublicationService
    {
        Task<IEnumerable<PublicationResponseDTO>> GetActivePublicationsAsync(); 
        Task<IEnumerable<PublicationResponseDTO>> GetAllPublicationsAsync();
        Task<PublicationResponseDTO?> GetPublicationByIdAsync(int id);
        Task<Publication?> GetPublicationEntityByIdAsync(int id);
        Task<Publication> CreatePublicationAsync(PublicationCreateDTO publicationDto);
        Task<bool> SoftDeletePublicationAsync(int id); 
        Task<PublicationResponseDTO?> UpdatePublicationAsync(int id, PublicationUpdateDTO publicationDto);
    }
}