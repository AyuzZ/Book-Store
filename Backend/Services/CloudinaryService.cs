using BookStore.Configs;
using BookStore.DTOs;
using CloudinaryDotNet;
using CloudinaryDotNet.Actions;
using Microsoft.Extensions.Options;

namespace BookStore.Services;

public class CloudinaryService : ICloudinaryService
{
    private readonly Cloudinary _cloudinary;
    private readonly CloudinaryConfig _config;
    private const string FOLDER_NAME = "book_images";
    public CloudinaryService(IOptions<CloudinaryConfig> config)
    {
        _config = config.Value;
        var account = new Account(_config.CloudName, _config.ApiKey, _config.ApiSecret);
        _cloudinary = new Cloudinary(account);
    }
    public async Task<CloudinaryUploadResultDTO> UploadImageAsync(IFormFile file)
    {
        try
        {
            using var stream = file.OpenReadStream();

            // unique file name
            var uniqueFileName = $"{Path.GetFileNameWithoutExtension(file.FileName)}_{Guid.NewGuid()}{Path.GetExtension(file.FileName)}";

            var uploadParams = new ImageUploadParams
            {
                File = new FileDescription(uniqueFileName, stream),
                Folder = FOLDER_NAME,
                PublicId = uniqueFileName,
                Transformation = new Transformation().Width(500).Height(500).Crop("fill").Gravity("face")
            };

            var uploadResult = await _cloudinary.UploadAsync(uploadParams);

            if (uploadResult.Error != null)
            {
                throw new Exception($"Failed to upload image to Cloudinary: {uploadResult.Error.Message}");
            }

            return new CloudinaryUploadResultDTO
            {
                Url = uploadResult.Url.ToString(),
                SecureUrl = uploadResult.SecureUrl.ToString(),
                PublicId = uploadResult.PublicId,
                Format = uploadResult.Format,
                Width = uploadResult.Width,
                Height = uploadResult.Height,
                ResourceType = uploadResult.ResourceType,
                Bytes = uploadResult.Bytes
            };
        }
        catch (Exception ex)
        {
            throw new Exception($"Failed to upload image to Cloudinary: {ex.Message}");
        }
        
    }

    public async Task<bool> DeleteImageAsync(string publicId)
    {
        if (string.IsNullOrWhiteSpace(publicId))
            throw new ArgumentException("Public ID cannot be null or empty", nameof(publicId));

        try
        {
            var deleteParams = new DeletionParams(publicId);
            var result = await _cloudinary.DestroyAsync(deleteParams);

            return result.Result == "ok";
        }
        catch (Exception ex)
        {
            throw new Exception($"Image deletion failed: {ex.Message}", ex);
        }
    }
}
