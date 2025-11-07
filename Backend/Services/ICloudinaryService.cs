using BookStore.DTOs;

namespace BookStore.Services;

public interface ICloudinaryService
{
    Task<CloudinaryUploadResultDTO> UploadImageAsync(IFormFile file);

    Task<bool> DeleteImageAsync(string publicId);
}
