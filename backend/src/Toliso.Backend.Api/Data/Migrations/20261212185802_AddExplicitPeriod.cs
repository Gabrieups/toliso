using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Toliso.Backend.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddExplicitPeriod : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "period",
                table: "purchases",
                type: "character varying(7)",
                maxLength: 7,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "period",
                table: "purchase_occurrences",
                type: "character varying(7)",
                maxLength: 7,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "period",
                table: "entries",
                type: "character varying(7)",
                maxLength: 7,
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "period",
                table: "purchases");

            migrationBuilder.DropColumn(
                name: "period",
                table: "purchase_occurrences");

            migrationBuilder.DropColumn(
                name: "period",
                table: "entries");
        }
    }
}
