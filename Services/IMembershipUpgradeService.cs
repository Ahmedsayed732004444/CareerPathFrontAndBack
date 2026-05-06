using CareerPathFinal.Contracts.Common;
using CareerPathFinal.Contracts.Users;
namespace CareerPathFinal.Services
{
    public interface IMembershipUpgradeService
    {
        Task<Result> RequestMembershipUpgradeAsync(string userId, MembershipUpgradeRequest request, CancellationToken cancellationToken);

        Task<Result<PaginatedList<MembershipUpgradeResponse>>> GetMembershipUpgradeStatusAsync(RequestFilters filters, CancellationToken cancellationToken);

        Task<Result> ApprovedRequestAsync(string Id, CancellationToken cancellationToken);

        Task<Result> RejectedRequestAsync(string Id, CancellationToken cancellationToken);
        
    }
}
