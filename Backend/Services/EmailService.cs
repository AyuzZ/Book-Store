using BookStore.Configs;
using Microsoft.Extensions.Options;
using System.Net;
using System.Net.Mail;

namespace BookStore.Services
{
    public class EmailService : IEmailService
    {
        private readonly EmailConfig _emailConfig;

        public EmailService(IOptions<EmailConfig> emailConfig)
        {
            _emailConfig = emailConfig.Value;
        }

        public async Task SendEmailAsync(string toEmail, string subject, string body)
        {
            try
            {
                var mailMessage = new MailMessage
                {
                    From = new MailAddress(_emailConfig.SenderEmail, _emailConfig.SenderName),
                    Subject = subject,
                    Body = body,
                    IsBodyHtml = true
                };

                mailMessage.To.Add(toEmail);

                using (var client = new SmtpClient(_emailConfig.SmtpServer))
                {
                    client.Port = _emailConfig.SmtpPort;
                    client.Credentials = new NetworkCredential(_emailConfig.Username, _emailConfig.Password);
                    client.EnableSsl = _emailConfig.EnableSsl;

                    await client.SendMailAsync(mailMessage);
                }
            }
            catch (Exception ex)
            {
                throw new Exception($"Failed to send email: {ex.Message}");
            }
        }

        public async Task SendOrderPlacedEmailAsync(string to, long memberId, int claimCode, int orderId,
            double totalAmount, double totalAmountWithIndividualBooksDiscount, double discountedPercentage,
            double finalTotal, string orderStatus, DateTime orderDate)
        {
            string subject = $"Order Placed #{orderId}";
            string message = $@"
                <html>
                <body style='font-family: Arial, sans-serif; line-height: 1.6; color: #333;'>
                    <div style='max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 5px;'>
                        <h2 style='color: #4a4a4a; border-bottom: 2px solid #f0f0f0; padding-bottom: 10px;'>Thank You for Placing an Order!</h2>
                        
                        <div style='background-color: #f9f9f9; padding: 15px; border-radius: 5px; margin-bottom: 20px;'>
                            <p><strong>Order Details:</strong></p>
                            <p>Order ID: #{orderId}</p>
                            <p>Membership ID: #{memberId}</p>
                            <p>Claim Code: <span style='background-color: #fff3cd; padding: 3px 6px; border-radius: 3px;'>{claimCode}</span></p>
                            <p>Order Date: {orderDate.ToString("MMMM dd, yyyy HH:mm")} UTC</p>
                            <p>Order Status: <span style='color: #856404; background-color: #fff3cd; padding: 3px 6px; border-radius: 3px;'>{orderStatus}</span></p>
                        </div>
                        
                        <div style='margin-bottom: 20px;'>
                            <table style='width: 100%; border-collapse: collapse;'>
                                <tr style='background-color: #f2f2f2;'>
                                    <th style='padding: 10px; text-align: left; border-bottom: 1px solid #ddd;'>Description</th>
                                    <th style='padding: 10px; text-align: right; border-bottom: 1px solid #ddd;'>Amount</th>
                                </tr>
                                <tr>
                                    <td style='padding: 10px; border-bottom: 1px solid #ddd;'>Initial Total</td>
                                    <td style='padding: 10px; text-align: right; border-bottom: 1px solid #ddd;'>Rs {totalAmount.ToString("0.00")}</td>
                                </tr>
                                <tr>
                                    <td style='padding: 10px; border-bottom: 1px solid #ddd;'>Total After Individual Book Discounts</td>
                                    <td style='padding: 10px; text-align: right; border-bottom: 1px solid #ddd;'>Rs {totalAmountWithIndividualBooksDiscount.ToString("0.00")}</td>
                                </tr>";

            if (discountedPercentage > 0)
            {
                message += $@"
                                <tr>
                                    <td style='padding: 10px; border-bottom: 1px solid #ddd;'>Additional Discount</td>
                                    <td style='padding: 10px; text-align: right; border-bottom: 1px solid #ddd;'>{discountedPercentage}%</td>
                                </tr>";
            }

            message += $@"
                                <tr style='font-weight: bold;'>
                                    <td style='padding: 10px; border-bottom: 1px solid #ddd;'>Final Total</td>
                                    <td style='padding: 10px; text-align: right; border-bottom: 1px solid #ddd;'>Rs {finalTotal.ToString("0.00")}</td>
                                </tr>
                            </table>
                        </div>
                        
                        <div style='background-color: #e8f4f8; padding: 15px; border-radius: 5px;'>
                            <p>Please keep your claim code for order pickup.</p>
                            <p>During pickup, provide your member id along with the claim code.</p>
                        </div>
                        
                        <div style='margin-top: 20px; text-align: center; color: #777; font-size: 14px;'>
                            <p>Thank you!</p>
                        </div>
                    </div>
                </body>
                </html>";

            await SendEmailAsync(to, subject, message);
        }

    }
}
