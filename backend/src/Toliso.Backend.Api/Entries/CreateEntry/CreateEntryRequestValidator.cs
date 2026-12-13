using FluentValidation;
using Toliso.Backend.Api.Shared;

namespace Toliso.Backend.Api.Entries.CreateEntry;

public class CreateEntryRequestValidator : AbstractValidator<CreateEntryRequest>
{
    public CreateEntryRequestValidator()
    {
        RuleFor(x => x.Period).Must(PeriodCalculator.IsValidPeriod)
            .WithMessage("Informe um período válido (AAAA-MM) para o lançamento.");
        RuleFor(x => x.Title).NotEmpty();
        RuleFor(x => x.Amount).GreaterThan(0);
    }
}
