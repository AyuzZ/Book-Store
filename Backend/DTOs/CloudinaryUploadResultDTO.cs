namespace BookStore.DTOs
{
    public class CloudinaryUploadResultDTO
    {
        public string Url { get; set; }
        public string SecureUrl { get; set; }
        public string PublicId { get; set; }
        public string Format { get; set; }
        public int Width { get; set; }
        public int Height { get; set; }
        public string ResourceType { get; set; }
        public long Bytes { get; set; }
    }
}
