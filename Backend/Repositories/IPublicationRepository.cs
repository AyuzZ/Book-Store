using BookStore.Entities;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace BookStore.Repositories
{
    public interface IPublicationRepository
    {
        Task<IEnumerable<Publication>> GetAllPublicationsAsync();
        Task<IEnumerable<Publication>> GetActivePublicationsAsync();
        Task<Publication?> GetPublicationByIdAsync(int id);
        Task<Publication> CreatePublicationAsync(Publication publication);
        Task<Publication?> UpdatePublicationAsync(int id, Publication publication);
        Task<bool> SoftDeletePublicationAsync(int id); 
        Task<bool> PublicationExistsAsync(int id);
        Task<bool> PublicationExistsByNameAsync(string name);
    }
}