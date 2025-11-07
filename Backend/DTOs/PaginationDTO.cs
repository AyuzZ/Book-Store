namespace BookStore.DTOs
{
    public class PaginationDTO<T>
    {
        public int Total { get; set; }
        public int PageNumber{ get; set; }
        public int PageSize { get; set; }
        public List<T> Data { get; set; }
    }
}
