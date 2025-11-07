using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BookStore.Migrations
{
    /// <inheritdoc />
    public partial class final : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "AspNetUsers",
                keyColumn: "Id",
                keyValue: 1L,
                columns: new[] { "ConcurrencyStamp", "PasswordHash" },
                values: new object[] { "b91e9380-5de2-4dce-bb08-42a6e2171fc0", "AQAAAAIAAYagAAAAEPrrF/wGL4ZZ4NkBzYPjgZz2hYwEf0NrtZ+G6HW2f0Dv1s+Ug1ubVTwH4mNlG8ziZA==" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "AspNetUsers",
                keyColumn: "Id",
                keyValue: 1L,
                columns: new[] { "ConcurrencyStamp", "PasswordHash" },
                values: new object[] { "9aa4b421-5d4d-427a-a34f-40acd5d722ff", "AQAAAAIAAYagAAAAELNDs7sDn/r3ZnhtMz1bqQOoyJAp+NAv/iIi75R07AIaNn0JYe/k6H2KtoA8H5Un7A==" });
        }
    }
}
