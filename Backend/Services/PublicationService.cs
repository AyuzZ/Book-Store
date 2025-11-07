using BookStore.DTOs;
using BookStore.Entities;
using BookStore.Repositories;

namespace BookStore.Services
{
    public class PublicationService : IPublicationService
    {
        private readonly IPublicationRepository _publicationRepository;

        public PublicationService(IPublicationRepository publicationRepository)
        {
            _publicationRepository = publicationRepository;
        }

        public async Task<IEnumerable<PublicationResponseDTO>> GetAllPublicationsAsync()
        {
            var publications = await _publicationRepository.GetAllPublicationsAsync();
            return publications.Select(ConvertToPublicationResponseDTO).ToList();
        }

        public async Task<IEnumerable<PublicationResponseDTO>> GetActivePublicationsAsync()
        {
            var activePublications = await _publicationRepository.GetActivePublicationsAsync();
            return activePublications.Select(ConvertToPublicationResponseDTO).ToList();
        }

        public async Task<PublicationResponseDTO?> GetPublicationByIdAsync(int id)
        {
            var publication = await _publicationRepository.GetPublicationByIdAsync(id);
            return publication is null ? null : ConvertToPublicationResponseDTO(publication);
        }

        public async Task<Publication?> GetPublicationEntityByIdAsync(int id)
        {
            return await _publicationRepository.GetPublicationByIdAsync(id);
        }

        public async Task<Publication> CreatePublicationAsync(PublicationCreateDTO publicationDto)
        {
            var publicationExists = await _publicationRepository.PublicationExistsByNameAsync(publicationDto.Name);
            if (publicationExists)
            {
                throw new Exception("Publication already exists");
            }

            var publication = new Publication
            {
                Name = publicationDto.Name,
                IsDeleted = false // Explicitly set to false when creating new publication
            };

            return await _publicationRepository.CreatePublicationAsync(publication);
        }

        public async Task<PublicationResponseDTO?> UpdatePublicationAsync(int id, PublicationUpdateDTO publicationDto)
        {
            var publication = new Publication
            {
                PublicationId = id,
                Name = publicationDto.Name
            };

            var updatedPublication = await _publicationRepository.UpdatePublicationAsync(id, publication);
            return updatedPublication is null ? null : ConvertToPublicationResponseDTO(updatedPublication);
        }

        private PublicationResponseDTO ConvertToPublicationResponseDTO(Publication publication)
        {
            return new PublicationResponseDTO
            {
                PublicationId = publication.PublicationId,
                Name = publication.Name,
                IsDeleted = publication.IsDeleted
            };
        }

        public async Task<bool> SoftDeletePublicationAsync(int id)
        {
            return await _publicationRepository.SoftDeletePublicationAsync(id);
        }
    }
}