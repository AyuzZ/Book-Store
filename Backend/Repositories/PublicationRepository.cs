using BookStore.Entities;
using Microsoft.EntityFrameworkCore;

namespace BookStore.Repositories
{
    public class PublicationRepository : IPublicationRepository
    {
        private ApplicationDBContext _context;

        public PublicationRepository(ApplicationDBContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<Publication>> GetAllPublicationsAsync()
        {
            return await _context.Publications.ToListAsync();
        }

        public async Task<IEnumerable<Publication>> GetActivePublicationsAsync()
        {
            return await _context.Publications.Where(p => !p.IsDeleted).ToListAsync();
        }

        public async Task<Publication?> GetPublicationByIdAsync(int id)
        {
            return await _context.Publications.FindAsync(id);
        }

        public async Task<Publication> CreatePublicationAsync(Publication publication)
        {
            publication.IsDeleted = false; // Ensure new publications are not deleted
            _context.Publications.Add(publication);
            await _context.SaveChangesAsync();
            return publication;
        }

        public async Task<Publication?> UpdatePublicationAsync(int id, Publication publication)
        {
            if (!await PublicationExistsAsync(id))
                return null;

            var existingPublication = await _context.Publications.FindAsync(id);
            if (existingPublication == null)
                return null;

            // Note: No check for IsDeleted here to allow updating soft-deleted publications

            existingPublication.Name = publication.Name;

            _context.Publications.Update(existingPublication);
            await _context.SaveChangesAsync();
            return existingPublication;
        }

        public async Task<bool> SoftDeletePublicationAsync(int id)
        {
            var publication = await _context.Publications.FindAsync(id);
            if (publication == null)
                return false;

            publication.IsDeleted = true;
            _context.Publications.Update(publication);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> PublicationExistsAsync(int id)
        {
            return await _context.Publications.AnyAsync(p => p.PublicationId == id);
        }

        public async Task<bool> PublicationExistsByNameAsync(string name)
        {
            return await _context.Publications.AnyAsync(p => p.Name == name);
        }
    }
}