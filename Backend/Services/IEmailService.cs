namespace BookStore.Services
{
    public interface IEmailService
    {
        Task SendEmailAsync(string toEmail, string subject, string body);

        Task SendOrderPlacedEmailAsync(string to, long memberId, int claimCode, int orderId,
            double totalAmount, double totalAmountWithIndividualBooksDiscount, double discountedPercentage,
            double finalTotal, string orderStatus, DateTime orderDate);
    }
}
