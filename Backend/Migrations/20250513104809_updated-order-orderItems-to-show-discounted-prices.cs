using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BookStore.Migrations
{
    /// <inheritdoc />
    public partial class updatedorderorderItemstoshowdiscountedprices : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "TotalAfterDiscount",
                table: "Orders",
                newName: "TotalAmountWithIndividualBooksDiscount");

            migrationBuilder.AddColumn<double>(
                name: "DiscountedPercentage",
                table: "Orders",
                type: "double precision",
                nullable: false,
                defaultValue: 0.0);

            migrationBuilder.AddColumn<double>(
                name: "FinalTotal",
                table: "Orders",
                type: "double precision",
                nullable: false,
                defaultValue: 0.0);

            migrationBuilder.AddColumn<double>(
                name: "DiscountedLineTotal",
                table: "OrderItems",
                type: "double precision",
                nullable: false,
                defaultValue: 0.0);

            migrationBuilder.AddColumn<double>(
                name: "DiscountedPercentage",
                table: "OrderItems",
                type: "double precision",
                nullable: false,
                defaultValue: 0.0);

            migrationBuilder.UpdateData(
                table: "AspNetUsers",
                keyColumn: "Id",
                keyValue: 1L,
                columns: new[] { "ConcurrencyStamp", "PasswordHash" },
                values: new object[] { "8857a23d-b884-48b1-9bb7-05040da97068", "AQAAAAIAAYagAAAAEPpIpWtwqL7BjKxQWGvpPSW8IM7642OxOZ2e4C/MRfAt3fcTc6egUy97e9yayf9f5g==" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "DiscountedPercentage",
                table: "Orders");

            migrationBuilder.DropColumn(
                name: "FinalTotal",
                table: "Orders");

            migrationBuilder.DropColumn(
                name: "DiscountedLineTotal",
                table: "OrderItems");

            migrationBuilder.DropColumn(
                name: "DiscountedPercentage",
                table: "OrderItems");

            migrationBuilder.RenameColumn(
                name: "TotalAmountWithIndividualBooksDiscount",
                table: "Orders",
                newName: "TotalAfterDiscount");

            migrationBuilder.UpdateData(
                table: "AspNetUsers",
                keyColumn: "Id",
                keyValue: 1L,
                columns: new[] { "ConcurrencyStamp", "PasswordHash" },
                values: new object[] { "de9f0d0b-dc7e-4306-bda6-d644bc5e57c2", "AQAAAAIAAYagAAAAEJB4pmMWIOyJm+0wME7Ned0nPOq/UlOfS7gqP6JHyZDkr4gkvNJCa5gn3QB5zIT57Q==" });
        }
    }
}
