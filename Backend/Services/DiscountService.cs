using BookStore.DTOs;
using BookStore.Entities;
using BookStore.Repositories;

namespace BookStore.Services
{
    public class DiscountService : IDiscountService
    {
        private readonly IDiscountRepository _discountRepository;
        private readonly IBookService _bookService;

        public DiscountService(IDiscountRepository discountRepository, IBookService bookService)
        {
            _discountRepository = discountRepository;
            _bookService = bookService;
        }

        public async Task CreateDiscountAsync(DiscountCreateDTO dto)
        {
            //input validation
            if ((dto.DiscountPercentage <= 0) || (dto.DiscountPercentage >= 100))
                throw new ArgumentException("Discount Percentage must be between 0 to 100.");
            if (dto.BookId <= 0)
                throw new ArgumentException("Book Id must be greater than 0");
            if (dto.StartDate >= dto.EndDate)
                throw new ArgumentException("End date must be after start date");

            // Validate if book exists, also retrieve it
            var book = await _bookService.GetBookEntityById(dto.BookId);
            if (book == null)
                throw new InvalidOperationException($"Book with ID {dto.BookId} does not exist");

            // Check if there's an overlapping discount
            bool hasOverlap = await _discountRepository.HasOverlappingDiscountsAsync(
                dto.BookId, dto.StartDate, dto.EndDate);

            if (hasOverlap)
                throw new Exception("Discount overlaps with an existing discount");

            Discount discount = new Discount
            {
                DiscountPercentage = dto.DiscountPercentage,
                StartDate = dto.StartDate,
                EndDate = dto.EndDate,
                BookId = dto.BookId,
                Book = book,
            };

            await _discountRepository.CreateDiscountAsync(discount);
        }

        public async Task<IEnumerable<DiscountResponseDTO>> GetAllDiscountsAsync()
        {
            var discounts = await _discountRepository.GetAllDiscountsAsync();
            return discounts.Select(ConvertToDiscountResponseDto);
        }

        public async Task<IEnumerable<DiscountResponseDTO>> GetAllActiveDiscountsAsync()
        {
            var discounts = await _discountRepository.GetAllActiveDiscountsAsync();
            return discounts.Select(ConvertToDiscountResponseDto);
        }

        public async Task<DiscountResponseDTO?> GetDiscountByIdAsync(int id)
        {
            var discount = await _discountRepository.GetDiscountByIdAsync(id);
            return discount is null ? null : ConvertToDiscountResponseDto(discount);
        }

        public async Task<Discount?> GetDiscountEntityByIdAsync(int id)
        {
            return await _discountRepository.GetDiscountByIdAsync(id);
        }

        public async Task<IEnumerable<DiscountResponseDTO>> GetDiscountsHistoryByBookIdAsync(int bookId)
        {
            var discounts = await _discountRepository.GetDiscountsHistoryByBookIdAsync(bookId);
            return discounts.Select(ConvertToDiscountResponseDto);
        }

        public async Task<DiscountResponseDTO?> GetActiveDiscountByBookIdAsync(int bookId)
        {
            var discount = await _discountRepository.GetActiveDiscountByBookIdAsync(bookId);
            return discount is null ? null : ConvertToDiscountResponseDto(discount);
        }

        public async Task UpdateDiscountAsync(DiscountUpdateDTO dto)
        {
            //input validation
            if (dto.DiscountId <= 0)
                throw new ArgumentException("Id must be greater than 0");
            if ((dto.DiscountPercentage <= 0) || (dto.DiscountPercentage >= 100))
                throw new ArgumentException("Discount Percentage must be between 0 to 100.");
            if (dto.BookId <= 0)
                throw new ArgumentException("Book Id must be greater than 0");
            if (dto.StartDate >= dto.EndDate) 
                throw new ArgumentException("End date must be after start date");


            // Check if the discount exists
            var existingDiscount = await _discountRepository.GetDiscountByIdAsync(dto.DiscountId);
            if (existingDiscount == null) 
                throw new Exception("Discount not found");

            var book = existingDiscount.Book;
            //if book is updated, Validate if book exists, also retrieve it
            if (existingDiscount.BookId != dto.BookId)
            {
                book = await _bookService.GetBookEntityById(dto.BookId);
                if (book == null)
                    throw new InvalidOperationException($"Book with ID {dto.BookId} does not exist");
            }

            // Check for overlapping discounts (excluding the current one)
            bool hasOverlap = await _discountRepository.HasOverlappingDiscountsAsync(
                dto.BookId, dto.StartDate, dto.EndDate, dto.DiscountId);
            if (hasOverlap) 
                throw new Exception("Discount overlaps with an existing discount");

            existingDiscount.DiscountPercentage = dto.DiscountPercentage;
            existingDiscount.StartDate = dto.StartDate;
            existingDiscount.EndDate = dto.EndDate;
            existingDiscount.BookId = dto.BookId;
            existingDiscount.Book = book;

            await _discountRepository.UpdateDiscount(existingDiscount);
        }

        public async Task DeleteDiscountAsync(int id)
        {
            var discount = await _discountRepository.GetDiscountByIdAsync(id);
            if (discount == null)
                throw new Exception("Discount not found");

            await _discountRepository.DeleteDiscount(discount);
        }

        private DiscountResponseDTO ConvertToDiscountResponseDto(Discount discount)
        {
            return new DiscountResponseDTO
            {
                DiscountId = discount.DiscountId,
                DiscountPercentage = discount.DiscountPercentage,
                StartDate = discount.StartDate,
                EndDate = discount.EndDate,
                BookId = discount.BookId
            };
        }
    }
}
