using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BookStore.Migrations
{
    /// <inheritdoc />
    public partial class bannerchanges : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "DiscountPrice",
                table: "Banners");

            migrationBuilder.DropColumn(
                name: "IsActive",
                table: "Banners");

            migrationBuilder.DropColumn(
                name: "UpdatedAt",
                table: "Banners");

            migrationBuilder.RenameColumn(
                name: "Title",
                table: "Banners",
                newName: "BannerTitle");

            migrationBuilder.RenameColumn(
                name: "ExpireDate",
                table: "Banners",
                newName: "EndDate");

            migrationBuilder.RenameColumn(
                name: "BannerText",
                table: "Banners",
                newName: "BannerDescription");

            migrationBuilder.UpdateData(
                table: "AspNetUsers",
                keyColumn: "Id",
                keyValue: 1L,
                columns: new[] { "ConcurrencyStamp", "PasswordHash" },
                values: new object[] { "9aa4b421-5d4d-427a-a34f-40acd5d722ff", "AQAAAAIAAYagAAAAELNDs7sDn/r3ZnhtMz1bqQOoyJAp+NAv/iIi75R07AIaNn0JYe/k6H2KtoA8H5Un7A==" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "EndDate",
                table: "Banners",
                newName: "ExpireDate");

            migrationBuilder.RenameColumn(
                name: "BannerTitle",
                table: "Banners",
                newName: "Title");

            migrationBuilder.RenameColumn(
                name: "BannerDescription",
                table: "Banners",
                newName: "BannerText");

            migrationBuilder.AddColumn<decimal>(
                name: "DiscountPrice",
                table: "Banners",
                type: "numeric",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "IsActive",
                table: "Banners",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<DateTime>(
                name: "UpdatedAt",
                table: "Banners",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.UpdateData(
                table: "AspNetUsers",
                keyColumn: "Id",
                keyValue: 1L,
                columns: new[] { "ConcurrencyStamp", "PasswordHash" },
                values: new object[] { "8857a23d-b884-48b1-9bb7-05040da97068", "AQAAAAIAAYagAAAAEPpIpWtwqL7BjKxQWGvpPSW8IM7642OxOZ2e4C/MRfAt3fcTc6egUy97e9yayf9f5g==" });
        }
    }
}
